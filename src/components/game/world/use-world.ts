"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { RealtimeChannel } from "@supabase/supabase-js";

import { CAR_PAINT, CREW, CREW_INVITES, JOB_CLIENTS, type JobClient, LAW_STATUS, PET, PLAYER, RESCUES } from "./art";
import { type VerifiedIdentity, verifyPass } from "./verify-pass";

import type { WorldAffiliation } from "@/game/core/affiliation";
import { uniformFor } from "@/game/core/careers";
import { validCar } from "@/game/core/cars";
import type { Avatar } from "@/game/core/cosmetics";
import { EMOTE_GAP_MS, emoteById } from "@/game/core/emotes";
import { canArrestPlayer, MAX_STARS } from "@/game/core/law";
import { parsePetTag } from "@/game/core/pets";
import { CHAT_INTERVAL, roomChatText, type RoomMessage } from "@/game/core/room-chat";
import { SERVER_CAPACITY, TILE, chatText } from "@/game/core/world";
import {
  heardMove,
  type MotionTrail,
  MOVE_INTERVAL_MS,
  PRESENCE_INTERVAL_MS,
} from "@/game/core/world-network";
import {
  claimWorld,
  releaseWorld,
  type WorldLease,
} from "@/lib/game/world-admission";
import { joinGameChannel } from "@/lib/realtime";
import { browserSupabase } from "@/lib/supabase-browser";

/**
 * Realtime multiplayer for one map on one server, over Supabase Realtime:
 * - presence: who's here, their look and a recent position (for late joiners)
 * - broadcast "m": movement (sent ~8×/s only while walking)
 * - broadcast "c": emotes and preset phrases (no free text, by design)
 * Private channels: the database only lets signed-in, non-banned members join
 * (see the games_world migration). The connection heals itself after Wi-Fi drops.
 * Names, employer badges and logos come from a server-signed world pass that
 * every client verifies, so nobody can pose as someone else or as verified staff.
 */
export type Connection =
  | "connecting"
  | "live"
  | "reconnecting"
  | "offline"
  | "full"
  | "busy"
  | "elsewhere"
  | "error"
  | "solo";

/** How long people stay on screen while the room moves to its next channel. */
const ROOM_CHANGE_MS = 8000;

export interface Me {
  affiliation?: WorldAffiliation | null;
  id: string;
  username: string;
  avatar: Avatar;
  /** Verified employer badge (company name), if any. */
  org: string | null;
  /** Company id whose parody logo they wear on their back. */
  badge: string | null;
  /** Server-signed identity (see lib/game/world-pass.ts). */
  pass: string | null;
  /** Key for checking other players' passes. Null only when the server has no secret (local dev). */
  publicKey: string | null;
}

export interface RemotePlayer {
  affiliation?: WorldAffiliation | null;
  pet?: string | null;
  car?: string | null;
  heading?: number;
  id: string;
  username: string;
  avatar: Avatar;
  org: string | null;
  badge: string | null;
  x: number;
  y: number;
  tx: number;
  /** 1 when they're up on a mezzanine or upper floor. */
  level?: number;
  ty: number;
  dir: 1 | -1;
  walking: boolean;
  /** Recent positions, for drawing them moving smoothly. */
  trail: MotionTrail;
  chat: { text: string; until: number } | null;
  /** The last emote, jump or flip heard from them. */
  emote?: { id: string; at: number } | null;
  heardAt: number;
}

/** Your current job client, compact for presence: "x,y,seed,mood|bubble". */
// Only position, look and mood are shared: never free text, so nobody can make a client "say" anything.
const clientTag = () => { const c = JOB_CLIENTS.get("mine"); return c ? `${Math.round(c.x)},${Math.round(c.y)},${c.seed},${c.mood}` : null; };
const SHARED_BUBBLE: Record<JobClient["mood"], string> = { waiting: "Waiting to be served…", happy: "Thank you!", unhappy: "Hmm, not quite right…", riding: "" };
interface Meta {
  client?: string | null;
  crew?: string | null;
  car?: string | null;
  pet?: string | null;
  heading?: number;
  /** Signed world pass. */
  p: string | null;
  /** Name, only trusted when the server has no signing key (local dev). */
  u: string;
  a: Avatar;
  x: number;
  y: number;
  d: 1 | -1;
  /** Floor: 1 when up on a deck. */
  l?: number;
}

export function useWorld({
  mapId,
  serverId,
  me,
  start,
}: {
  mapId: string;
  serverId: string;
  me: Me;
  start: { x: number; y: number };
}) {
  const [status, setStatus] = useState<Connection>("connecting");
  const [ping, setPing] = useState<number | null>(null);
  const [roster, setRoster] = useState(0);
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const lastChat = useRef(0);
  const sendingChat = useRef(false);
  const localLaw = useRef({ stars: 0, police: false });
  const players = useRef(new Map<string, RemotePlayer>());
  const channelRef = useRef<RealtimeChannel | null>(null);
  const pos = useRef({
    ...start,
    d: 1 as 1 | -1,
    car: null as string | null,
    heading: 0,
  });
  /** What you're wearing now: a change goes out with the next heartbeat. */
  const avatarNow = useRef(me.avatar);
  avatarNow.current = me.avatar;
  const lastSent = useRef(0);
  const bump = useCallback(() => setRoster((n) => n + 1), []);

  useEffect(() => {
    setMessages([]);
    lastChat.current = 0;
    // Private places (your home) are single player: no channel at all.
    if (serverId === "solo") {
      setStatus("solo");
      return;
    }
    const sb = browserSupabase();
    if (!sb) {
      setStatus("error");
      return;
    }
    let disposed = false,
      blocked = false,
      connecting = false;
    setStatus("connecting");
    let currentTopic = "",
      expiresAt = 0;
    let renewal: ReturnType<typeof setTimeout> | undefined;
    let expiry: ReturnType<typeof setTimeout> | undefined;
    let closeRoom = () => {};
    let clientId = crypto.randomUUID();
    const map = players.current;
    map.clear();
    const stop = (state: Connection) => {
      if (disposed || blocked) return;
      blocked = true;
      clearTimeout(renewal);
      clearTimeout(expiry);
      closeRoom();
      channelRef.current = null;
      map.clear();
      bump();
      setStatus(state);
      void releaseWorld(sb, clientId);
    };
    const openRoom = (lease: WorldLease) => {
      closeRoom();
      // The room's channel changes every minute. Everyone moves across within a few seconds, so
      // they stay on screen meanwhile; only people who don't turn up are taken away.
      const settledAt = map.size ? Date.now() + ROOM_CHANGE_MS : 0;
      currentTopic = lease.topic!;
      let closed = false,
        syncQueued = false,
        lastTrack = 0;
      let trackedPosition = { x: -1, y: -1 };
      let syncTimer: ReturnType<typeof setTimeout> | undefined;
      let deferredTrack: ReturnType<typeof setTimeout> | undefined;
      let settleTimer: ReturnType<typeof setTimeout> | undefined;
      const checked = new Map<string, VerifiedIdentity | null | "pending">();
      const channel = sb.channel(currentTopic, {
        config: {
          private: true,
          presence: { key: me.id },
          broadcast: { self: false, ack: true },
        },
      });
      channelRef.current = channel;
      const cancelled = () => disposed || blocked || closed;
      const meta = (): Meta => ({
        p: me.pass,
        u: me.username,
        a: avatarNow.current,
        x: Math.round(pos.current.x),
        y: Math.round(pos.current.y),
        d: pos.current.d,
        l: PLAYER.level,
        car: pos.current.car,
        heading: pos.current.heading,
        pet: PET.tag,
        crew: CREW.id && CREW.role ? `${CREW.id}:${CREW.role}` : null,
        client: clientTag(),
      });
      const scheduleSync = () => {
        if (syncQueued || cancelled()) return;
        syncQueued = true;
        syncTimer = setTimeout(() => {
          syncQueued = false;
          if (!cancelled()) sync();
        }, 16);
      };
      const identify = (id: string, m: Meta): VerifiedIdentity | null => {
        if (!me.publicKey)
          return {
            id,
            username: String(m.u ?? "player").slice(0, 40),
            org: null,
            badge: null,
          };
        if (typeof m.p !== "string" || m.p.length > 2000) return null;
        const got = checked.get(m.p);
        if (got === undefined) {
          checked.set(m.p, "pending");
          const pass = m.p;
          void verifyPass(pass, me.publicKey).then((who) => {
            if (!cancelled()) {
              checked.set(pass, who);
              scheduleSync();
            }
          });
          return null;
        }
        if (
          got === "pending" ||
          !got ||
          got.id !== id ||
          (got.expiresAt && got.expiresAt <= Date.now())
        )
          return null;
        return got;
      };
      const sync = () => {
        if (cancelled()) return;
        const state = channel.presenceState<Meta>();
        const ids = Object.keys(state).sort();
        if (
          ids.length > SERVER_CAPACITY &&
          ids.indexOf(me.id) >= SERVER_CAPACITY
        ) {
          stop("full");
          return;
        }
        const seen = new Set<string>(),
          activePasses = new Set<string>();
        for (const id of ids.slice(0, SERVER_CAPACITY)) {
          if (id === me.id) continue;
          const m = state[id]?.[0];
          if (!m || !Number.isFinite(m.x) || !Number.isFinite(m.y)) continue;
          if (typeof m.p === "string") activePasses.add(m.p);
          const who = identify(id, m);
          if (!who) continue;
          seen.add(id);
          const p = map.get(id);
          const identity = {
            username: who.username,
            avatar:
              mapId === "prison"
                ? m.a
                : uniformFor(who.occupation ?? null, m.a),
            org: who.org,
            badge: who.badge,
            affiliation: who.affiliation ?? null,
            car: validCar(m.car) ? m.car : null,
            pet: parsePetTag(m.pet) ? m.pet as string : null,
            heading: Number.isFinite(m.heading) ? m.heading : 0,
            level: m.l === 1 ? 1 : 0,
          };
          const crew = typeof m.crew === "string" ? /^([0-9a-f-]{36}):([a-z-]{2,30})$/i.exec(m.crew) : null;
          if (crew) CREW_INVITES.set(id, { name: who.username, crew: crew[1], role: crew[2], x: m.x, y: m.y });
          else CREW_INVITES.delete(id);
          // The NPC client another player is serving: everyone sees them.
          const job = typeof m.client === "string" ? /^(-?\d+),(-?\d+),(\d{1,4}),(waiting|happy|unhappy|riding)$/.exec(m.client) : null;
          if (job) JOB_CLIENTS.set(`p:${id}`, { id: `p:${id}`, x: +job[1], y: +job[2], seed: +job[3], mood: job[4] as JobClient["mood"], bubble: SHARED_BUBBLE[job[4] as JobClient["mood"]], colour: "#ffd166" });
          else JOB_CLIENTS.delete(`p:${id}`);
          if (!p)
            map.set(id, {
              ...identity,
              id,
              x: m.x,
              y: m.y,
              tx: m.x,
              ty: m.y,
              dir: m.d === -1 ? -1 : 1,
              walking: false,
              trail: { points: [] },
              chat: null,
              heardAt: Date.now(),
            });
          else {
            Object.assign(p, identity);
            if (Date.now() - p.heardAt > 4000 && (p.tx !== m.x || p.ty !== m.y)) {
              p.tx = m.x;
              p.ty = m.y;
              heardMove(p.trail, m.x, m.y, identity.heading ?? 0, performance.now());
            }
          }
        }
        if (Date.now() >= settledAt) for (const id of map.keys()) if (!seen.has(id)) map.delete(id);
        for (const id of CREW_INVITES.keys()) if (!seen.has(id)) CREW_INVITES.delete(id);
        for (const id of JOB_CLIENTS.keys()) if (id.startsWith("p:") && !seen.has(id.slice(2))) JOB_CLIENTS.delete(id);
        for (const pass of checked.keys())
          if (!activePasses.has(pass)) checked.delete(pass);
        bump();
      };
      channel.on("presence", { event: "sync" }, scheduleSync);
      channel.on("broadcast", { event: "m" }, ({ payload }) => {
        if (
          cancelled() ||
          !payload ||
          typeof payload.i !== "string" ||
          !Number.isFinite(payload.x) ||
          !Number.isFinite(payload.y)
        )
          return;
        const p = map.get(payload.i);
        if (!p) return;
        p.tx = payload.x;
        p.ty = payload.y;
        p.dir = payload.d === -1 ? -1 : 1;
        p.walking = Boolean(payload.w);
        p.level = payload.l === 1 ? 1 : 0;
        p.car =
          validCar(payload.car)
            ? payload.car
            : null;
        p.heading = Number.isFinite(payload.heading) ? payload.heading : 0;
        heardMove(p.trail, p.tx, p.ty, p.heading ?? 0, performance.now());
        p.heardAt = Date.now();
      });
      // Someone else in the room is being taken away by ambulance: play it here too.
      channel.on("broadcast", { event: "rescue" }, ({ payload }) => {
        if (cancelled() || !payload || typeof payload.i !== "string" || !map.has(payload.i)) return;
        const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
        const stopX = n(payload.stopX), stopY = n(payload.stopY), elapsed = n(payload.elapsed);
        if (stopX === null || stopY === null || elapsed === null || elapsed < 0 || elapsed > 26000) return;
        const axisX = payload.axisX === 0 ? 0 : 1, axisY = axisX ? 0 : 1;
        const path = (v: unknown) => Array.isArray(v) && v.length >= 4 && v.length <= 400 && v.length % 2 === 0 && v.every((x) => typeof x === "number" && Number.isFinite(x) && Math.abs(x) < 2000) ? (v as number[]) : undefined;
        const wreck = payload.wreck === "bike" || (typeof payload.wreck === "string" && validCar(payload.wreck)) ? payload.wreck as string : null;
        RESCUES.set(payload.i, { startedAt: performance.now() - elapsed, stopX, stopY, axisX, axisY, inPath: path(payload.inPath), outPath: path(payload.outPath), wreck, vehicle: payload.vehicle === "police" ? "police" : "ambulance",
          ...(wreck && n(payload.wreckX) !== null && n(payload.wreckY) !== null ? { wreckX: n(payload.wreckX)!, wreckY: n(payload.wreckY)!, wreckHeading: n(payload.wreckHeading) } : {}) });
      });
      // Wanted stars and police patrols, so officers can find wanted players (and everyone sees the tags).
      channel.on("broadcast", { event: "law" }, ({ payload }) => {
        if (cancelled() || !payload || typeof payload.i !== "string" || !map.has(payload.i)) return;
        const stars = Number.isInteger(payload.s) && payload.s >= 0 && payload.s <= MAX_STARS ? payload.s : 0;
        LAW_STATUS.set(payload.i, { stars, police: payload.p === 1, at: Date.now() });
      });
      // The target needs five stars and the arresting officer must be nearby.
      channel.on("broadcast", { event: "arrest" }, ({ payload }) => {
        if (cancelled() || !payload || typeof payload.i !== "string" || payload.t !== me.id || !canArrestPlayer(localLaw.current.stars)) return;
        const officer = map.get(payload.i), status = LAW_STATUS.get(payload.i);
        if (!officer || !status?.police) return;
        if (Math.hypot(officer.tx - pos.current.x, officer.ty - pos.current.y) > TILE * 3) return;
        window.dispatchEvent(new CustomEvent("illumed:arrested", { detail: { by: officer.username } }));
      });
      const heardChat = new Map<string, number>();
      channel.on("broadcast", { event: "chat" }, ({ payload }) => {
        if (cancelled() || !payload || typeof payload.i !== "string" || typeof payload.id !== "string" || payload.id.length>80) return;
        const player = map.get(payload.i), text = roomChatText(payload.text), now = Date.now();
        if (!player || !text || now-(heardChat.get(player.id) ?? 0)<CHAT_INTERVAL) return;
        heardChat.set(player.id,now);
        setMessages(old=>old.some(m=>m.id===payload.id)?old:[...old,{id:payload.id,userId:player.id,username:player.username,text,at:now}].slice(-60));
        player.chat={text,until:now+6000}; bump();
      });
      channel.on("broadcast", { event: "c" }, ({ payload }) => {
        if (cancelled() || !payload || typeof payload.i !== "string") return;
        const p = map.get(payload.i),
          text = typeof payload.t === "string" ? chatText(payload.t) : null;
        if (p && text) {
          p.chat = { text, until: Date.now() + 4500 };
          bump();
        }
      });
      channel.on("broadcast", { event: "e" }, ({ payload }) => {
        if (cancelled() || !payload || typeof payload.i !== "string" || typeof payload.e !== "string") return;
        const p = map.get(payload.i), now = Date.now();
        if (!p || !(payload.e === "jump" || emoteById(payload.e)) || now - (p.emote?.at ?? 0) < 120) return;
        p.emote = { id: payload.e, at: now };
      });
      let trackedCrew: string | null = null;
      let trackedClient: string | null = null;
      let trackedLook = avatarNow.current;
      const track = async () => {
        if (cancelled()) return;
        const wait = PRESENCE_INTERVAL_MS - (Date.now() - lastTrack);
        if (wait > 0) {
          clearTimeout(deferredTrack);
          deferredTrack = setTimeout(() => void track(), wait + 1);
          return;
        }
        lastTrack = Date.now();
        const t0 = performance.now(),
          result = await channel.track(meta());
        if (cancelled()) return;
        if (result !== "ok") {
          stop("error");
          return;
        }
        trackedPosition = { x: pos.current.x, y: pos.current.y };
        trackedCrew = CREW.id;
        trackedClient = clientTag();
        trackedLook = avatarNow.current;
        setPing(Math.round(performance.now() - t0));
        setStatus(navigator.onLine ? "live" : "offline");
      };
      const onStatus = (s: string) => {
        if (cancelled()) return;
        if (s === "SUBSCRIBED") void track();
        else if (s === "AUTH_ERROR") stop("error");
        else if (["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(s))
          setStatus(navigator.onLine ? "reconnecting" : "offline");
      };
      closeRoom = () => {
        closed = true;
        window.clearInterval(heartbeat);
        clearTimeout(syncTimer);
        clearTimeout(deferredTrack);
        clearTimeout(settleTimer);
        if (channelRef.current === channel) channelRef.current = null;
        void sb.removeChannel(channel);
        checked.clear();
      };
      const heartbeat = window.setInterval(() => {
        if (Date.now() >= expiresAt) {
          stop("error");
          return;
        }
        if (
          channel.state === "joined" &&
          (Math.hypot(
            pos.current.x - trackedPosition.x,
            pos.current.y - trackedPosition.y,
          ) > 8 || trackedCrew !== CREW.id || trackedClient !== clientTag() || trackedLook !== avatarNow.current)
        )
          void track();
      }, PRESENCE_INTERVAL_MS);
      if (settledAt) settleTimer = setTimeout(scheduleSync, ROOM_CHANGE_MS + 50);
      void joinGameChannel(sb, channel, me.id, onStatus, cancelled);
    };
    const refresh = async () => {
      if (disposed || blocked || connecting) return;
      connecting = true;
      try {
        const lease = await claimWorld(sb, mapId, serverId, clientId);
        if (disposed || blocked) {
          void releaseWorld(sb, clientId);
          return;
        }
        if (!lease.accepted) {
          stop(
            lease.reason === "room_full"
              ? "full"
              : lease.reason === "already_connected"
                ? "elsewhere"
                : "busy",
          );
          return;
        }
        expiresAt = lease.expiresAt!;
        clearTimeout(expiry);
        expiry = setTimeout(
          () => stop("error"),
          Math.max(0, expiresAt - Date.now()),
        );
        if (currentTopic !== lease.topic) openRoom(lease);
        renewal = setTimeout(
          () => void refresh(),
          Math.max(250, Math.min(30000, lease.rotateAt! - Date.now() + 100)),
        );
      } catch {
        if (!navigator.onLine) { stop("offline"); return; }
        // Network and admission timeouts are temporary. Keep retrying instead
        // of permanently blocking the room until the whole view is remounted.
        setStatus(navigator.onLine ? "reconnecting" : "offline");
        clearTimeout(renewal);
        renewal = setTimeout(() => void refresh(), 5_000);
      } finally {
        connecting = false;
      }
    };
    const offline = () => setStatus("offline");
    const online = () => {
      if (!disposed) {
        if (blocked) {
          // A prolonged outage may have expired/released the old reservation.
          // Use a fresh token so delayed old cleanup cannot release the retry.
          blocked = false;
          clientId = crypto.randomUUID();
          currentTopic = "";
          setStatus("reconnecting");
        }
        clearTimeout(renewal);
        void refresh();
      }
    };
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    void refresh();
    return () => {
      disposed = true;
      clearTimeout(renewal);
      clearTimeout(expiry);
      closeRoom();
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);
      map.clear();
      void releaseWorld(sb, clientId);
    };
    // The username is fixed for a session and outfits are sent on their own; never re-join for them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapId, serverId, me.id, bump]);

  /** Call every frame with the local position; sends at most ~8 updates a second. */
  const reportMove = useCallback(
    (
      x: number,
      y: number,
      d: 1 | -1,
      walking: boolean,
      car: string | null = null,
      heading = 0,
    ) => {
      // Your own paint job goes out with the car, so the room sees the colour you picked.
      if (car && !car.startsWith("bus:") && CAR_PAINT.colours[car]) car = `${car}@${CAR_PAINT.colours[car]}`;
      const vehicleChanged = pos.current.car !== car;
      pos.current = { x, y, d, car, heading };
      const ch = channelRef.current;
      if (!ch || ch.state !== "joined") return;
      const now = performance.now();
      if (
        vehicleChanged ||
        (walking && now - lastSent.current > MOVE_INTERVAL_MS)
      ) {
        lastSent.current = now;
        void ch.send({
          type: "broadcast",
          event: "m",
          payload: {
            i: me.id,
            x: Math.round(x),
            y: Math.round(y),
            d,
            w: walking ? 1 : 0,
            l: PLAYER.level,
            car,
            heading,
          },
        });
      }
    },
    [me.id],
  );

  const stopped = useCallback(() => {
    const ch = channelRef.current;
    if (!ch || ch.state !== "joined") return;
    const { x, y, d, car, heading } = pos.current;
    void ch.send({
      type: "broadcast",
      event: "m",
      payload: {
        i: me.id,
        x: Math.round(x),
        y: Math.round(y),
        d,
        w: 0,
        l: PLAYER.level,
        car,
        heading,
      },
    });
  }, [me.id]);

  const say = useCallback(
    (text: string) => {
      if (!chatText(text)) return;
      const ch = channelRef.current;
      if (!ch || ch.state !== "joined") return;
      void ch.send({
        type: "broadcast",
        event: "c",
        payload: { i: me.id, t: text },
      });
    },
    [me.id],
  );

  const lastEmote = useRef(0);
  /** Shows the room what you're doing. */
  const showEmote = useCallback((id: string) => {
    const ch = channelRef.current, now = Date.now(), quick = id === "jump" || id === "flip";
    if (!ch || ch.state !== "joined" || (!quick && now - lastEmote.current < EMOTE_GAP_MS)) return;
    if (!quick) lastEmote.current = now;
    void ch.send({ type: "broadcast", event: "e", payload: { i: me.id, e: id } });
  }, [me.id]);

  const sendChat = useCallback(async (value: string) => {
    const text=roomChatText(value), channel=channelRef.current;
    if(!text || !channel || channel.state!=="joined") return "Chat is disconnected. Reconnect before sending.";
    if(sendingChat.current || Date.now()-lastChat.current<CHAT_INTERVAL) return "Wait a moment before sending another message.";
    sendingChat.current=true; lastChat.current=Date.now();
    const id=crypto.randomUUID();
    try {
      const result=await channel.send({type:"broadcast",event:"chat",payload:{i:me.id,id,text}});
      if(result!=="ok" || channelRef.current!==channel) return "Message was not confirmed. Please try again.";
      setMessages(old=>[...old,{id,userId:me.id,username:me.username,text,at:Date.now()}].slice(-60));
      return null;
    } catch { return "Message could not be sent. Please try again."; }
    finally { sendingChat.current=false; }
  },[me.id,me.username]);

  /** Share your wanted stars / patrol status with the room. */
  const reportLaw = useCallback((stars: number, police: boolean) => {
    localLaw.current = { stars, police };
    const ch = channelRef.current;
    if (!ch || ch.state !== "joined") return;
    void ch.send({ type: "broadcast", event: "law", payload: { i: me.id, s: stars, p: police ? 1 : 0 } });
  }, [me.id]);
  /** As a patrol officer, request an arrest of a five-star player beside you. */
  const reportArrest = useCallback((target: string) => {
    const ch = channelRef.current;
    if (!ch || ch.state !== "joined" || !localLaw.current.police) return false;
    const player = players.current.get(target);
    if (!player || !canArrestPlayer(LAW_STATUS.get(target)?.stars ?? 0)) return false;
    if (Math.hypot(player.tx - pos.current.x, player.ty - pos.current.y) >= TILE * 1.6) return false;
    void ch.send({ type: "broadcast", event: "arrest", payload: { i: me.id, t: target } });
    return true;
  }, [me.id]);
  /** Tell the room you're being taken away by ambulance, so they see it too. */
  const reportRescue = useCallback((r: { stopX: number; stopY: number; axisX: number; axisY: number; elapsed: number; inPath?: number[]; outPath?: number[]; wreck?: string | null; vehicle?: "ambulance" | "police" }) => {
    const ch = channelRef.current;
    if (!ch || ch.state !== "joined") return;
    void ch.send({ type: "broadcast", event: "rescue", payload: { i: me.id, ...r } });
  }, [me.id]);

  return {
    reportRescue,
    reportLaw,
    reportArrest,
    messages,
    sendChat,
    showEmote,
    status,
    ping,
    players,
    roster,
    reportMove,
    stopped,
    say,
    count: players.current.size + 1,
  };
}

/** Aggregate counts only; no project-wide presence fanout or exposed roster. */
export function useLobby(
  here: { map: string; server: string } | null,
  userId: string,
) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sb = browserSupabase();
    if (!sb) return;
    let disposed = false;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        // Counts need a session; signed-out players would only collect 401s.
        const { data: auth } = await sb.auth.getSession();
        if (!auth.session) return;
        const { data, error } = await sb.rpc("world_counts");
        if (!disposed && !error && data?.counts) {
          setCounts(data.counts);
          setReady(true);
        }
      } catch {
        /* Counts are advisory; admission remains authoritative. */
      } finally {
        if (!disposed)
          timer = setTimeout(() => void poll(), 15000 + Math.random() * 3000);
      }
    };
    void poll();
    return () => {
      disposed = true;
      clearTimeout(timer);
    };
  }, [here?.map, here?.server, userId]);
  return { counts, ready };
}
