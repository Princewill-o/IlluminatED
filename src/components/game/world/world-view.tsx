"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";


import dynamic from "next/dynamic";

import { Bike, Bus, CarFront, DoorOpen, Gamepad2, Keyboard, MessageCircle, Sparkles, TrainFront, Users } from "lucide-react";
import { createPortal } from "react-dom";

import { ControllerLegend } from "./controller-legend";
import { type Phase, createFx, drawFx, ukPhase } from "./fx";
import { HudSlot } from "./hud";
import { LearningTracker } from "./learning-tracker";
import { drawMap } from "./tiles";
import { WorldFigure, poseWorldFigure } from "../character";
import { AffiliationBadge } from "./affiliation-badge";
import { useCityArea } from "./area-title";
import { LIFT_CABIN, ARRIVE_LEVEL, AUTOPILOT, ArtScenery, CAMERA_VIEW, steersByLook, LEVEL_JUMP, NPC_SPOTS, ONLINE, PLAYER, PLAYER_VEHICLE, SHOVE, TRAFFIC_BOXES, WORLD_RULES, fadeArtProps } from "./art";
import { EmoteWheel } from "./emote-wheel";
import { HomeFloorPlan } from "./home-floor-plan";
import { RoomChat } from "./room-chat";
import { TrainTimes } from "./train-times";
import { BikeUnder, StationArt } from "./transport";
import { type Connection, type Me, type RemotePlayer, useWorld } from "./use-world";
import { VoiceChat, VOICE_RANGE } from "./voice-chat";
const World3D = dynamic(() => import("./world3d").then((module) => module.World3D), { ssr: false });
import MOVERS from "../../../../public/world/movers.json";
import { AvatarFigure } from "../avatar";
import { npcLook } from "../char3d";
import type { TechEvent } from "../event-ads";
import { play, soundOn } from "../sound";
import { hasFrontDoor } from "./door3d";
import { RIDE, TRAIN_CALL } from "./train-state";

import { doActivity } from "@/components/game/world/use-needs";
import type { WorldAffiliation } from "@/game/core/affiliation";
import { driveStep, nearestDrivingSpot, nudgePedestrianFromTraffic, vehicleFits, type DrivingCollision, type VehicleObstacle } from "@/game/core/driving";
import { edgeLoop } from "@/game/core/edge-loop";
import { REACTION_MOVE } from "@/game/core/emotes";
import { displayFrames } from "@/game/core/frame-budget";
import type { HomeAction } from "@/game/core/homes";
import { roadCruiseSpeed, crashImpact } from "@/game/core/living-world";
import type { WorldNavigation } from "@/game/core/navigation";
import type { Pursuit } from "@/game/core/pursuit";
import { stickCentre, stickVector } from "@/game/core/touch-stick";
import { acceptRoadViolation, checkRoadViolation, createRoadCooldown, trafficMoveDistance, type RoadViolation, type TrafficVehicle } from "@/game/core/traffic-rules";
import { CARRIAGE, arriveFrame, canBoardTrain, departFrame, doorCentres, trainDoorOpenAt, trainStop } from "@/game/core/train";
import { freeRoadLoop, motorwayCarArrival } from "@/game/core/uk-navigation";
import { isUKScene, loopRoadPosition } from "@/game/core/uk-world";
import { BUS_LENGTH, BUS_WIDTH, CAR_LENGTH, CAR_WIDTH } from "@/game/core/vehicles";
import { GRAPHICS_KEY, detectGraphicsTier, readGraphicsSetting, type GraphicsSetting, type GraphicsTier } from "@/game/core/visual-quality";
import { PLAYER_RADIUS, REGIONS, TILE, WALK_SPEED, blocked, chatText, elevationAt, levelMap, type Portal, type WorldMap, portalAt, roomAt, safeSpot, serverById, step } from "@/game/core/world";
import { nearbyPlayers, shownMove, VISIBLE_PLAYERS } from "@/game/core/world-network";
import { retainNearbySnapshot } from "@/game/core/world-ui-snapshots";
import { nativeFeel } from "@/lib/native-feel";
import { cn } from "@/lib/utils";



/** Holding Shift: a run, for longer walks. */
const RUN = 1.6;
/** How long the last step through a door takes. */
const STEP_IN_MS = 260;
const NO_TRAIL = { points: [] };
const SPRITE_H = 64;
const SPRITE_W = 64;

/** Static scenery: painted once per map into a canvas under the players. */
const Scenery = memo(function Scenery({ map, night }: { map: WorldMap; night: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) drawMap(ctx, map, night);
  }, [map, night]);
  return <canvas ref={ref} width={map.width} height={map.height} className="absolute top-0 left-0 [image-rendering:pixelated]" aria-hidden />;
});

function PortalMarker({ portal, near }: { portal: Portal; near: boolean }) {
  const r = portal.rect;
  // Bus stops are obvious already: only light up when you're at one.
  if (portal.to.kind === "bus" && !near) return null;
  const k = portal.to.kind;
  const Icon =
    k === "bike"
      ? Bike
      : k === "dealer"
        ? CarFront
      : k === "games"
        ? Gamepad2
        : k === "tube" || (k === "map" && portal.to.mapId.startsWith("station-"))
          ? TrainFront
          : k === "map" || k === "bus"
            ? Bus
            : k === "desk"
              ? MessageCircle
              : k === "link"
                ? Sparkles
                : DoorOpen;
  return (
    <div
      className={cn(
        "absolute rounded-md border-2 transition-colors",
        near ? "border-[#f2d9a6] bg-[#f2d9a6]/35" : "border-dashed border-white/70 bg-white/15",
      )}
      style={{ left: r.x + 2, top: r.y + 2, width: r.w - 4, height: r.h - 4 }}
    >
      <span className="absolute -top-3 left-1/2 grid size-5 -translate-x-1/2 place-items-center rounded-full bg-[#0d1726]/80 text-white">
        <Icon className="size-3" aria-hidden />
      </span>
    </div>
  );
}

function Sprite({
  avatar,
  badge,
  username,
  org,
  affiliation,
  me = false,
  hidden = false,
  innerRef,
  bubbleRef,
  bike,
  car,
}: {
  bike?: string | null;
  car?: string | null;
  avatar: Me["avatar"];
  badge: string | null;
  username: string;
  org: string | null;
  affiliation?: WorldAffiliation | null;
  me?: boolean;
  hidden?: boolean;
  innerRef: (el: HTMLDivElement | null) => void;
  bubbleRef?: (el: HTMLDivElement | null) => void;
}) {
  return (
    <div ref={innerRef} className="absolute top-0 left-0 will-change-transform" style={{ width: SPRITE_W, height: SPRITE_H }}>
      <div
        ref={bubbleRef}
        className="absolute -top-[46px] left-1/2 z-10 hidden -translate-x-1/2 rounded-2xl bg-[#f3f6fb] px-3 py-1 text-xs font-bold whitespace-nowrap text-[#0d1726] shadow-[0_3px_0_0_rgba(0,0,0,0.45)]"
      />
      <div className="td-root absolute inset-x-0 bottom-2 h-0">
        <span aria-hidden className="absolute -bottom-1 left-1/2 h-3 w-10 -translate-x-1/2 rounded-[50%] bg-black/25" />
        {bike && !car && <BikeUnder colour={bike} />}
        {car && <span className="car-sprite absolute top-0 left-1/2 block" data-car={car} />}
        <WorldFigure avatar={avatar} badge={badge} ghost={hidden || Boolean(car)} />
      </div>
      <div className="absolute top-full left-1/2 -mt-1 flex -translate-x-1/2 flex-col items-center whitespace-nowrap">
        <AffiliationBadge value={affiliation} />
        <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", me ? "bg-[#f2d9a6] text-[#0d1726]" : "bg-black/70 text-white")}>
          {me ? "You" : `@${username}`}
        </span>
        {org && <span className="mt-0.5 rounded-full bg-[#6bc6ff] px-2 py-0.5 text-[10px] font-black text-[#0d1726]">✓ {org}</span>}
      </div>
    </div>
  );
}

/**
 * The stick. It waits in the corner, and jumps to wherever the left thumb lands, so nobody has to
 * look down to find it. Push well past the rim to run. A quick tap still reaches the city behind it.
 */
function Joystick({ onMove, driving = false }: { onMove: (dx: number, dy: number, run: boolean) => void; driving?: boolean }) {
  const base = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const hold = useRef<{ id: number; x: number; y: number; startX: number; startY: number; at: number; moved: boolean; run: boolean } | null>(null);
  const place = (shiftX: number, shiftY: number, knobX: number, knobY: number) => {
    if (base.current) base.current.style.transform = `translate(${shiftX}px, ${shiftY}px)`;
    if (knob.current) knob.current.style.transform = `translate(calc(-50% + ${knobX}px), calc(-50% + ${knobY}px))`;
  };
  const shift = useRef({ x: 0, y: 0 });
  const update = (clientX: number, clientY: number) => {
    const h = hold.current;
    if (!h || !base.current) return;
    const reach = base.current.offsetWidth / 2 - (knob.current?.offsetWidth ?? 44) / 2 + 6;
    const v = stickVector(clientX - h.x, clientY - h.y, reach, h.run);
    if (v.run !== h.run) nativeFeel("tap");
    h.run = v.run;
    base.current.dataset.run = String(v.run && !driving);
    place(shift.current.x, shift.current.y, v.knobX, v.knobY);
    onMove(v.x, v.y, v.run && !driving);
  };
  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (hold.current || !base.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    base.current.style.transform = "none";
    const r = base.current.getBoundingClientRect();
    const c = stickCentre(e.clientX, e.clientY, r.width, window.innerWidth, window.innerHeight);
    shift.current = { x: c.x - (r.left + r.width / 2), y: c.y - (r.top + r.height / 2) };
    base.current.dataset.held = "true";
    hold.current = { id: e.pointerId, x: c.x, y: c.y, startX: e.clientX, startY: e.clientY, at: performance.now(), moved: false, run: false };
    update(e.clientX, e.clientY);
  };
  const move = (e: React.PointerEvent) => {
    const h = hold.current;
    if (!h || h.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - h.startX, e.clientY - h.startY) > 8) h.moved = true;
    update(e.clientX, e.clientY);
  };
  const end = (e: React.PointerEvent, cancelled = false) => {
    const h = hold.current;
    if (!h || h.id !== e.pointerId) return;
    hold.current = null;
    shift.current = { x: 0, y: 0 };
    if (base.current) { base.current.dataset.held = "false"; base.current.dataset.run = "false"; }
    place(0, 0, 0, 0);
    onMove(0, 0, false);
    // A quick tap was meant for the person or door behind the stick.
    if (!cancelled && !h.moved && performance.now() - h.at < 220) {
      const zone = e.currentTarget as HTMLElement;
      const under = document.elementsFromPoint(e.clientX, e.clientY).find((el) => !zone.contains(el));
      under?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY }));
    }
  };
  return (
    <div
      role="application"
      aria-label={driving ? "Drive: up to accelerate, down to brake or reverse, left or right to steer" : "Move joystick. Push further out to run"}
      className="stick-zone pointer-events-auto touch-none"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={(e) => end(e)}
      onPointerCancel={(e) => end(e, true)}
      onLostPointerCapture={(e) => end(e, true)}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div ref={base} className="stick" aria-hidden><div ref={knob} className="stick__knob" /></div>
    </div>
  );
}

const STATUS: Record<Connection, { text: string; dot: string }> = {
  connecting: { text: "Connecting…", dot: "#ffd166" },
  live: { text: "Connected", dot: "#5fd3a5" },
  reconnecting: { text: "Reconnecting…", dot: "#ffd166" },
  offline: { text: "Offline: check your Wi-Fi", dot: "#ff7a6b" },
  full: { text: "Server full", dot: "#ff7a6b" },
  busy: { text: "Service busy · try again shortly", dot: "#ff7a6b" },
  elsewhere: { text: "Already connected in another tab", dot: "#ff7a6b" },
  error: { text: "Can't connect", dot: "#ff7a6b" },
  solo: { text: "Just you", dot: "#8fb4ff" },
};

export function WorldView({
  map,
  serverId,
  me,
  arriveAt,
  onPortal,
  onRoom,
  onChangeServer,
  onDrivingOffence,
  onNearby,
  speed = 1,
  bike = null,
  car = null,
  ads = [],
  paused = false,
  transitioning = false,
  police = null,
  homeAction = null,
  offlinePreview = false,
  navigation = null,
  trainingRole = null,
  trainingPanelOpen = false,
}: {
  navigation?: WorldNavigation | null;
  homeAction?: HomeAction | null;
  offlinePreview?: boolean;
  trainingRole?: string | null;
  trainingPanelOpen?: boolean;
  paused?: boolean;
  transitioning?: boolean;
  police?: Pursuit | null;
  /** Real tech events shown on billboards around the world. */
  ads?: TechEvent[];
  /** The car you're driving, if any (sprite id from the dealership). */
  car?: string | null;
  /** Movement multiplier (hire bikes). */
  speed?: number;
  /** Colour of the bike you're riding, if any. */
  bike?: string | null;
  map: WorldMap;
  serverId: string;
  me: Me;
  arriveAt?: { x: number; y: number; heading?: number; speed?: number };
  onPortal: (portal: Portal) => void;
  onRoom?: (room: string | null) => void;
  onChangeServer: () => void;
  onNearby?: (people: import("@/game/core/city-social").NearbyPerson[]) => void;
  onDrivingOffence?: (offence: RoadViolation) => void;
}) {
  const policeRef = useRef(police);
  const homeActionRef = useRef(homeAction);
  homeActionRef.current = homeAction;
  const getHomeAction = useCallback(() => homeActionRef.current, []);
  policeRef.current = police;
  const getPolice = useCallback(() => policeRef.current, []);
  const wasFlying = useRef(false);
  const start = useRef(safeSpot(levelMap(map, ARRIVE_LEVEL.level), arriveAt?.x ?? map.spawn.x, arriveAt?.y ?? map.spawn.y));
  const world = useWorld({ mapId: map.id, serverId: offlinePreview ? "solo" : serverId, me, start: start.current });
  const viewport = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const meEl = useRef<HTMLDivElement | null>(null);
  const meBubble = useRef<HTMLDivElement | null>(null);
  const els = useRef(new Map<string, HTMLDivElement>());
  const bubbles = useRef(new Map<string, HTMLDivElement>());
  const pausedRef = useRef(paused);

  const keys = useRef(new Set<string>());
  const stick = useRef({ x: 0, y: 0 });
  const gamepadMove = useRef({ x: 0, y: 0 });
  const gamepadBrake = useRef(false);
  const gamepadButtons = useRef({ interact: false, jump: false });
  const target = useRef<{ x: number; y: number } | null>(null);
  /** Camera position in world px, shared with the click handler. */
  const camRef = useRef({ x: 0, y: 0 });
  /** Pre-rendered 3D maps are viewed closer up, so people are small next to buildings and cars. */
  const zoom = map.art === "london" || map.art === "highlands" ? 1.7 : map.art ? 1.35 : 1;
  const activeZoom = useRef(zoom);
  /** Every playable map uses the same fully modelled 3D scene. */
  const [immersive, setImmersive] = useState(false);
  // Graphics: Auto picks a tier from the device and steps down if frames stay slow.
  const [graphicsSetting, setGraphicsSetting] = useState<GraphicsSetting>("auto");
  const [autoTier, setAutoTier] = useState<GraphicsTier>("balanced");
  const [graphicsNote, setGraphicsNote] = useState("");
  const [graphicsDetected, setGraphicsDetected] = useState(false);
  // Settings now live in the pause menu (Esc); it tells us when they change.
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ graphics?: string; immersive?: boolean }>).detail ?? {};
      if (d.graphics !== undefined) setGraphicsSetting(readGraphicsSetting(d.graphics));
      if (d.immersive !== undefined) setImmersive(d.immersive);
    };
    window.addEventListener("illumed:world-settings", on);
    return () => window.removeEventListener("illumed:world-settings", on);
  }, []);
  useEffect(() => {
    try { setGraphicsSetting(readGraphicsSetting(localStorage.getItem(GRAPHICS_KEY))); } catch { /* Optional. */ }
    let tier: GraphicsTier = "balanced";
    try {
      // A device that had to step down before starts on that tier straight away.
      const saved = sessionStorage.getItem("world-graphics-auto") ?? localStorage.getItem("world-graphics-auto");
      if (saved === "high" || saved === "balanced" || saved === "performance") tier = saved;
      else {
        let gpu = "";
        try { const gl = document.createElement("canvas").getContext("webgl"); const info = gl?.getExtension("WEBGL_debug_renderer_info"); gpu = String(info && gl ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : ""); gl?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { /* Unknown GPU. */ }
        const nav = navigator as Navigator & { deviceMemory?: number };
        tier = detectGraphicsTier({ touch: window.matchMedia("(pointer: coarse)").matches, cores: navigator.hardwareConcurrency || 4, memory: nav.deviceMemory ?? 4, gpu });
      }
    } catch { /* Defaults to balanced. */ }
    setAutoTier(tier);
    setGraphicsDetected(true);
  }, []);
  const graphicsTier: GraphicsTier = graphicsSetting === "auto" ? autoTier : graphicsSetting;
  const onSlowGraphics = useCallback((next: GraphicsTier) => {
    if (graphicsSetting !== "auto") return;
    setAutoTier(next);
    try { sessionStorage.setItem("world-graphics-auto", next); localStorage.setItem("world-graphics-auto", next); } catch { /* Optional. */ }
    setGraphicsNote(`Switched to ${next === "balanced" ? "Balanced" : "Performance"} graphics for smoother play. Change it in Settings.`);
    window.setTimeout(() => setGraphicsNote(""), 6000);
  }, [graphicsSetting]);
  const [graphicsState, setGraphicsState] = useState<"loading" | "ready" | "unavailable">("loading");
  const sceneFrozen=useRef(false);sceneFrozen.current=graphicsState!=="ready"||transitioning;
  const is3d=graphicsState!=="unavailable";
  pausedRef.current=paused||graphicsState!=="ready";
  const sceneReady=useCallback(()=>setGraphicsState("ready"),[]);
  useEffect(()=>setGraphicsState("loading"),[map.id]);
  const speedRef = useRef(speed);
  const walkInput = useRef({ x: 0, y: 0 });
  // The Run button on touch screens: on until you tap it again.
  const runHeld = useRef(false);
  // Where the thumb is now. The loop reads it every frame, so a pause never forgets a thumb that is still down.
  const thumb = useRef({ x: 0, y: 0 });
  const stickRun = useRef(false);
  useEffect(() => {
    const run = (event: Event) => { runHeld.current = Boolean((event as CustomEvent).detail); };
    window.addEventListener("illumed:run", run);
    return () => window.removeEventListener("illumed:run", run);
  }, []);
  speedRef.current = speed;
  const carRef = useRef(car);
  carRef.current = car;
  const offenceCallback = useRef(onDrivingOffence);
  offenceCallback.current = onDrivingOffence;
  const lastImpactFx = useRef(0);
  const roadCooldown = useRef(createRoadCooldown());
  const pos = useRef({ ...start.current, d: 1 as 1 | -1, walking: false, heading: arriveAt?.heading ?? 0, speed: arriveAt?.speed ?? 0 });
  const myChat = useRef<{ text: string; until: number } | null>(null);
  const [near, setNear] = useState<Portal | null>(null);
  const [sheet, setSheet] = useState(false);
  const [touch, setTouch] = useState(false);
  const [gamepadConnected, setGamepadConnected] = useState(false);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  useEffect(() => {
    if(!onNearby)return;
    let previous:import("@/game/core/city-social").NearbyPerson[]|null=null;
    const refresh=()=>{
      const people:import("@/game/core/city-social").NearbyPerson[]=[
        ...NPC_SPOTS.filter(n=>n.id&&n.name).map(n=>({id:n.id!,name:n.name!,kind:"npc" as const,x:n.x,y:n.y,distance:Math.hypot(n.x-PLAYER.x,n.y-PLAYER.y)})),
        ...Array.from(world.players.current.values()).filter(p=>!hidden.has(p.id)).map(p=>({id:p.id,name:p.username,kind:"player" as const,x:p.x,y:p.y,distance:Math.hypot(p.x-PLAYER.x,p.y-PLAYER.y)})),
      ];
      const next=people.filter(p=>p.distance<=64).sort((a,b)=>a.distance-b.distance).slice(0,8);
      const snapshot=previous?retainNearbySnapshot(previous,next,true):next;
      if(snapshot!==previous){previous=snapshot;onNearby(snapshot);}
    };
    refresh();const timer=setInterval(refresh,350);
    return()=>{clearInterval(timer);onNearby([]);};
  },[map.id,onNearby,world.players,hidden]);

  const [picked, setPicked] = useState<RemotePlayer | null>(null);
  const [roster, setRoster] = useState<RemotePlayer[] | null>(null);
  const nearRef = useRef<Portal | null>(null);
  const roomRef = useRef<string | null>(null);
  const { players, reportMove, stopped, say, showEmote } = world;
  useEffect(() => {
    const did = (event: Event) => showEmote(String((event as CustomEvent).detail?.id ?? ""));
    window.addEventListener("illumed:did", did);
    return () => window.removeEventListener("illumed:did", did);
  }, [showEmote]);
  // Your live ambulance rescue is shared with everyone in the room.
  const reportRescue = world.reportRescue;
  useEffect(() => {
    const on = (e: Event) => reportRescue((e as CustomEvent).detail);
    window.addEventListener("illumed:rescue-start", on);
    return () => window.removeEventListener("illumed:rescue-start", on);
  }, [reportRescue]);
  // Wanted stars and patrol status go to the room; patrol officers can arrest wanted players.
  const { reportLaw, reportArrest } = world;
  useEffect(() => {
    const law = (e: Event) => { const d = (e as CustomEvent<{ stars: number; police: boolean }>).detail; reportLaw(d.stars, d.police); };
    const arrest = (e: Event) => { if (!reportArrest((e as CustomEvent<{ target: string }>).detail.target)) e.preventDefault(); };
    window.addEventListener("illumed:law", law);
    window.addEventListener("illumed:arrest-player", arrest);
    return () => { window.removeEventListener("illumed:law", law); window.removeEventListener("illumed:arrest-player", arrest); };
  }, [reportLaw, reportArrest]);
  // Every map starts you on the ground floor.
  useEffect(() => { PLAYER.level = ARRIVE_LEVEL.level; PLAYER.z = map.deck && ARRIVE_LEVEL.level ? map.deck.height : 0; ARRIVE_LEVEL.level = 0; }, [map]);
  // Share who's in this server with the rest of the game (interview-room deals).
  useEffect(() => {
    const sync = () => ONLINE.splice(0, ONLINE.length, ...[...players.current.values()].filter(p => !hidden.has(p.id)).map(p => ({ id: p.id, username: p.username, x: p.tx, y: p.ty })));
    sync();
    const timer = setInterval(sync, 700);
    return () => { clearInterval(timer); ONLINE.length = 0; };
  }, [players, hidden]);
  const fxCanvas = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>("day");
  const phaseRef = useRef<Phase>("day");

  // Collecting a car/parking is an explicit move. Reset momentum before resuming.
  useEffect(() => {
    const requested = arriveAt ?? pos.current;
    const candidate = { ...requested, heading: arriveAt?.heading ?? pos.current.heading, speed: arriveAt?.speed ?? 0 };
    const destination = car ? motorwayCarArrival(map, vehicleFits(map, candidate) ? candidate : nearestDrivingSpot(map, requested)) : safeSpot(map, requested.x, requested.y);
    if (destination) Object.assign(pos.current, destination, { speed: car ? arriveAt?.speed ?? 0 : 0, walking: false });
    keys.current.clear();
    stick.current = { x: 0, y: 0 }; thumb.current = { x: 0, y: 0 };
    target.current = null;
  }, [map, car, arriveAt]);

  // Live UK time of day (checked every minute).
  useEffect(() => {
    const update = () => {
      phaseRef.current = ukPhase();
      setPhase(phaseRef.current);
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Keep the effects canvas the size of the viewport.
  useEffect(() => {
    const vp = viewport.current;
    const c = fxCanvas.current;
    if (!vp || !c) return;
    const fit = () => {
      c.width = vp.clientWidth;
      c.height = vp.clientHeight;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(vp);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(pointer: coarse)");
    const changed = () => setTouch(query.matches || navigator.maxTouchPoints > 0);
    changed(); query.addEventListener("change", changed);
    return () => query.removeEventListener("change", changed);
  }, []);

  const unavailable3d=useCallback(()=>{setGraphicsState("unavailable");window.dispatchEvent(new CustomEvent("illuminated:scene-failed",{detail:{mapId:map.id}}));},[map.id]);
  const getMe3d = useCallback(() => pos.current, []);
  const getOthers3d = useCallback(
    () => {
      const now = Date.now();
      // Local video capture can lift the on-screen player cap (development only).
      const limit = process.env.NODE_ENV === "development" ? (window as unknown as { __crowd?: { limit?: number } }).__crowd?.limit : undefined;
      const list = limit ? [...players.current.values()].filter(rp => !hidden.has(rp.id)).sort((a, b) => Math.hypot(a.x - pos.current.x, a.y - pos.current.y) - Math.hypot(b.x - pos.current.x, b.y - pos.current.y)).slice(0, limit) : nearbyPlayers(players.current.values(), pos.current, hidden);
      return list.map((rp) => ({ id: rp.id, x: rp.x, y: rp.y, walking: rp.walking, level: rp.level, avatar: rp.avatar, car: rp.car, pet: rp.pet ?? null, heading: rp.heading, badge: rp.badge, username: rp.username, affiliation: rp.affiliation, emote: rp.emote ?? null, chat: rp.chat && rp.chat.until > now ? rp.chat.text : null }));
    },
    [players, hidden],
  );
  const nearPortal3d = useCallback(() => nearRef.current, []);
  const bikeNow = useRef(bike);
  bikeNow.current = bike;
  const enter = useCallback(() => {
    if (pausedRef.current) return;
    // Station trains are boarded by walking through an open doorway.
    if (map.kind === "station" && nearRef.current?.id === "board") return;
    if (nearRef.current) onPortal(nearRef.current);
  }, [onPortal, map.kind]);
  // Standard browser gamepad mapping: left stick moves, Cross interacts,
  // Square jumps, and Circle brakes while driving.
  useEffect(() => {
    let frame = 0;
    let connected = false;
    const poll = () => {
      const pad = Array.from(navigator.getGamepads?.() ?? []).find((item) => item?.connected) ?? null;
      const nowConnected = Boolean(pad);
      if (connected !== nowConnected) {
        connected = nowConnected;
        setGamepadConnected(nowConnected);
      }
      if (!pad || pausedRef.current) {
        gamepadMove.current = { x: 0, y: 0 };
        gamepadBrake.current = false;
        gamepadButtons.current = { interact: false, jump: false };
      } else {
        const axis = (n: number) => Math.abs(n) < 0.18 ? 0 : n;
        let x = axis(pad.axes[0] ?? 0);
        let y = axis(pad.axes[1] ?? 0);
        if (pad.buttons[14]?.pressed) x = -1;
        if (pad.buttons[15]?.pressed) x = 1;
        if (pad.buttons[12]?.pressed) y = -1;
        if (pad.buttons[13]?.pressed) y = 1;
        gamepadMove.current = { x, y };
        gamepadBrake.current = Boolean(pad.buttons[1]?.pressed);
        const interact = Boolean(pad.buttons[0]?.pressed);
        const jump = Boolean(pad.buttons[2]?.pressed);
        if (interact && !gamepadButtons.current.interact) enter();
        if (jump && !gamepadButtons.current.jump) window.dispatchEvent(new Event("illuminated:jump"));
        gamepadButtons.current = { interact, jump };
      }
      frame = requestAnimationFrame(poll);
    };
    frame = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(frame);
  }, [enter]);
  const [showControls,setShowControls]=useState(false);
  const portalCooldown = useRef(performance.now()+1800);
  const stepIn = useRef<{ portal: Portal; x: number; y: number; at: number } | null>(null);
  const portalCallback = useRef(onPortal);
  portalCallback.current = onPortal;

  // Keyboard: WASD / arrow keys to walk, E or Enter to go through a door.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      if (pausedRef.current || e.target instanceof HTMLElement && e.target.closest("button, a, [role=dialog], [contenteditable=true]")) return;
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift"].includes(k) || k === " " && carRef.current) {
        e.preventDefault();
        keys.current.add(k);
        if (k !== "shift") target.current = null;
      } else if (k === "e" || k === "enter") {
        if(!e.repeat)enter();
      }
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    const blur = () => { keys.current.clear(); thumb.current = { x: 0, y: 0 }; stickRun.current = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [enter]);

  // The game loop: move, collide, follow with the camera, smooth other players.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const simulationDue = displayFrames;
    const fx = createFx(map);
    const cam = { x: NaN, y: NaN };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastStep = 0;
    let lastFade = 0;
    const anim = new Map<string, { ang: number; phase: number; walk: number }>();
    let nextChirp = performance.now() + 3000;
    let bumpUntil = 0;
    const frame = (now: number) => {
      if (document.hidden) {
        last = now;
        raf = requestAnimationFrame(frame);
        return;
      }
      if (!simulationDue(now)) { raf = requestAnimationFrame(frame); return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      stick.current = thumb.current;
      if (pausedRef.current || PLAYER.knockedUntil > now) {
        keys.current.clear();
        stick.current = { x: 0, y: 0 };
        target.current = null;
        if (!sceneFrozen.current || PLAYER.knockedUntil > now) pos.current.speed = 0;
      }
      const k = keys.current;
      const driving = Boolean(carRef.current);
      // Behind and first-person views: W/S walk where you're looking, A/D step sideways,
      // left/right arrows turn. Driving keeps its own steering.
      const look = steersByLook() && !driving;
      if (look) {
        const turn = (k.has("arrowright") ? 1 : 0) - (k.has("arrowleft") ? 1 : 0);
        if (turn && !pausedRef.current) CAMERA_VIEW.yaw -= turn * 2.4 * dt;
      }
      let dx = (k.has("d") || (!look && k.has("arrowright")) ? 1 : 0) - (k.has("a") || (!look && k.has("arrowleft")) ? 1 : 0);
      let dy = (k.has("s") || k.has("arrowdown") ? 1 : 0) - (k.has("w") || k.has("arrowup") ? 1 : 0);
      if (!dx && !dy && (stick.current.x || stick.current.y)) {
        dx = stick.current.x;
        dy = stick.current.y;
      } else if (!dx && !dy && (gamepadMove.current.x || gamepadMove.current.y)) {
        dx = gamepadMove.current.x;
        dy = gamepadMove.current.y;
      }
      if (look && (dx || dy)) {
        // Forward is (sin yaw, cos yaw) on the ground; right is (-cos yaw, sin yaw).
        const fx = Math.sin(CAMERA_VIEW.yaw), fz = Math.cos(CAMERA_VIEW.yaw);
        const ax = -dy * fx - dx * fz, az = -dy * fz + dx * fx;
        dx = ax; dy = az;
      }
      // On foot, ease into and out of a walk (about a tenth of a second each way) so starts,
      // stops and changes of direction curve naturally instead of snapping.
      if (!driving) {
        const pushing = Math.hypot(dx, dy) > 0.01;
        const ease = 1 - Math.exp(-dt * (pushing ? 12 : 20));
        walkInput.current.x += (dx - walkInput.current.x) * ease;
        walkInput.current.y += (dy - walkInput.current.y) * ease;
        if (!pushing && Math.hypot(walkInput.current.x, walkInput.current.y) < 0.04) walkInput.current = { x: 0, y: 0 };
        dx = walkInput.current.x; dy = walkInput.current.y;
      } else walkInput.current = { x: 0, y: 0 };
      const p = pos.current;
      const before = { x: p.x, y: p.y, heading: p.heading, speed: p.speed };
      let collision: DrivingCollision | undefined;
      let stepped: { x: number; y: number } | null = null;
      const obstacles: VehicleObstacle[] = driving && (map.art === "london" || isUKScene(map.id)) ? [
        ...TRAFFIC_BOXES.filter((t): t is NonNullable<typeof t> => Boolean(t)),
        ...NPC_SPOTS.map((person, i) => ({ ...person, hw: 5, hh: 5, kind: "pedestrian" as const, id: `resident-${i}` })),
      ] : [];
      // Hop-on bus: follow the planned road route, easing in and out of stops.
      const auto = !sceneFrozen.current && driving && AUTOPILOT.route.length > 0 ? (() => {
        if (AUTOPILOT.leg === 0) { const first = AUTOPILOT.route[0]; p.x = first.x; p.y = first.y; AUTOPILOT.leg = 1; }
        const goal = AUTOPILOT.route[AUTOPILOT.leg];
        if (!goal) return null;
        const last = AUTOPILOT.route[AUTOPILOT.route.length - 1];
        const left = Math.hypot(last.x - p.x, last.y - p.y);
        const cruise = Math.min(200, 60 + left * 0.8);
        // After waiting 1.5 s behind something, edge on slowly rather than stopping again.
        const creeping = ((AUTOPILOT as { waited?: number }).waited ?? 0) >= 1.5;
        AUTOPILOT.speed = pausedRef.current ? 0 : creeping ? Math.max(AUTOPILOT.speed, 50) : Math.min(cruise, AUTOPILOT.speed + 120 * dt);
        let travel = AUTOPILOT.speed * dt, x = p.x, y = p.y, heading = p.heading;
        while (travel > 0 && AUTOPILOT.route[AUTOPILOT.leg]) {
          const g = AUTOPILOT.route[AUTOPILOT.leg], gx = g.x - x, gy = g.y - y, d = Math.hypot(gx, gy);
          if (d > 0.01) heading = Math.atan2(gy, gx);
          if (d <= .01) { AUTOPILOT.leg++; continue; }
          const own: TrafficVehicle = { id: "player", x: x / TILE, y: y / TILE, heading, length: BUS_LENGTH, width: BUS_WIDTH };
          const vehicles: TrafficVehicle[] = TRAFFIC_BOXES.filter((b): b is NonNullable<typeof b> => Boolean(b)).map((b, i) => ({ id: b.id ?? `solid-${i}`, x: b.x / TILE, y: b.y / TILE, heading: Math.atan2(b.dy ?? 0, b.dx ?? 1), length: Math.max(b.hw, b.hh) * 2 / TILE, width: Math.min(b.hw, b.hh) * 2 / TILE }));
          const desired = Math.min(travel, d, TILE * .15);
          // A bus waits for traffic and people, but never gets stuck: after a short wait it
          // edges on at walking pace (ambient traffic gives way to it).
          const clear = trafficMoveDistance(own, desired / TILE, Date.now(), vehicles, NPC_SPOTS.map(n => ({ x: n.x / TILE, y: n.y / TILE }))) * TILE;
          const blocked = clear < desired - .001;
          if (!blocked) (AUTOPILOT as { waited?: number }).waited = 0;
          const allowed = blocked && creeping ? desired : clear;
          if (blocked && !creeping) { (AUTOPILOT as { waited?: number }).waited = ((AUTOPILOT as { waited?: number }).waited ?? 0) + dt; AUTOPILOT.speed = 0; break; }
          x += gx / d * allowed; y += gy / d * allowed; travel -= allowed;
          if (d - allowed < .01) AUTOPILOT.leg++;
        }
        if (!AUTOPILOT.route[AUTOPILOT.leg]) {
          const done = AUTOPILOT.onArrive;
          AUTOPILOT.route = []; AUTOPILOT.leg = 0; AUTOPILOT.speed = 0; AUTOPILOT.onArrive = null;
          window.setTimeout(() => done?.(), 0);
        }
        return { x, y, heading, speed: AUTOPILOT.speed };
      })() : null;
      const driven = sceneFrozen.current ? {x:p.x,y:p.y,heading:p.heading,speed:p.speed} : auto ?? (driving ? driveStep(map, p, { throttle: pausedRef.current ? 0 : -dy, steer: pausedRef.current ? 0 : dx, brake: pausedRef.current || k.has(" ") || gamepadBrake.current, maxSpeed: roadCruiseSpeed(map.id, speedRef.current) }, dt,
        obstacles, (impact) => { collision = impact; }) : null);
      if (collision && !pausedRef.current) {
        // Impact effects at the front of the vehicle (sparks, debris, dust), at most every 0.35 s.
        if (now - lastImpactFx.current > 350 && collision.speed > 20) {
          lastImpactFx.current = now;
          const h = driven?.heading ?? p.heading ?? 0;
          window.dispatchEvent(new CustomEvent("illumed:impact", { detail: { x: p.x / TILE + Math.cos(h) * 1.1, y: p.y / TILE + Math.sin(h) * 1.1, strength: Math.min(1, collision.speed / 220), soft: collision.kind === "pedestrian" } }));
        }
        const impact = crashImpact(collision.speed, collision.kind === "pedestrian");
        if (impact.damage) window.dispatchEvent(new CustomEvent("illuminated:vehicle-crash", { detail: { ...impact, speed: collision.speed } }));
      }
      if (driven && !auto && (map.art === "london" || isUKScene(map.id)) && !pausedRef.current) {
        const violation = map.id === "city" || collision ? checkRoadViolation(before, driven, Date.now(), { collision, pedestrians: NPC_SPOTS.map(person => ({ x: person.x / TILE, y: person.y / TILE })) }) : null;
        if (violation && acceptRoadViolation(roadCooldown.current, violation, Date.now())) {
          play("door", soundOn());
          offenceCallback.current?.(violation);
        }
      }
      // Two-level rooms: walk on the grid of the level you're on (ground or deck).
      // Sandbox flight (player worlds): glide over everything, inside the map's edges.
      const flying = WORLD_RULES.fly && !driving;
      // Landing: come down on the nearest open ground.
      if (wasFlying.current && !flying) { const land = safeSpot(levelMap(map, 0), p.x, p.y); p.x = land.x; p.y = land.y; PLAYER.level = 0; }
      wasFlying.current = flying;
      const glide = () => {
        const len = Math.hypot(dx, dy) || 1, sp = WALK_SPEED * 2.2 * speedRef.current * dt * Math.min(1, Math.hypot(dx, dy));
        return { x: Math.max(TILE, Math.min(map.width - TILE, p.x + dx / len * sp)), y: Math.max(TILE, Math.min(map.height - TILE, p.y + dy / len * sp)) };
      };
      // The lift: you come out on the other floor, at its doors.
      if (LEVEL_JUMP.pending) { LEVEL_JUMP.pending = false; PLAYER.level = LEVEL_JUMP.level; p.x = LEVEL_JUMP.x; p.y = LEVEL_JUMP.y; }
      // Through a building's door: the last step carries you onto the threshold, then the journey starts.
      const entering = stepIn.current;
      if (entering && !pausedRef.current) {
        const k = Math.min(1, (now - entering.at) / STEP_IN_MS), r = entering.portal.rect;
        dx = 0; dy = -1;
        stepped = { x: entering.x + (r.x + r.w / 2 - entering.x) * k, y: entering.y + (r.y + PLAYER_RADIUS + 1 - entering.y) * k };
        if (k >= 1) { stepIn.current = null; walkInput.current = { x: 0, y: 0 }; const { portal } = entering; window.setTimeout(() => portalCallback.current(portal), 0); }
      } else if (entering) stepIn.current = null;
      let next = driven ?? stepped ?? (flying ? glide() : step(levelMap(map, PLAYER.level), p, dx, dy, dt, speedRef.current * (k.has("shift") || runHeld.current || stickRun.current ? RUN : 1)));
      if(map.id.startsWith("lift-cabin") && LIFT_CABIN.doors<.85) next={x:Math.max(2.4*TILE,Math.min(6.6*TILE,next.x)),y:Math.max(1.4*TILE,Math.min(4.6*TILE,next.y))};
      // Shoved: slide back over about a third of a second, stopping at walls.
      if (!driven && (SHOVE.x || SHOVE.y)) {
        const k = 1 - Math.exp(-dt * 9), mx = SHOVE.x * k, my = SHOVE.y * k, ground = levelMap(map, PLAYER.level);
        if (!blocked(ground, next.x + mx, next.y + my)) next = { ...next, x: next.x + mx, y: next.y + my };
        SHOVE.x -= mx; SHOVE.y -= my;
        if (Math.hypot(SHOVE.x, SHOVE.y) < 0.5) { SHOVE.x = 0; SHOVE.y = 0; }
      }
      if (map.kind === "station" && RIDE.active) {
        // On the train: you move about inside the carriage while it carries you along.
        const frame = RIDE.phase === "departing" ? departFrame((now - RIDE.at) / 1000) : RIDE.phase === "arriving" || RIDE.phase === "docked" ? arriveFrame((now - RIDE.at) / 1000) : { offset: 0, doorOpen: 1 };
        const trainX = trainStop(map.cols) + frame.offset;
        const length = Math.hypot(dx, dy) || 1;
        const distance = pausedRef.current ? 0 : WALK_SPEED * speedRef.current * dt * Math.min(1, Math.hypot(dx, dy));
        const rel = Math.max(CARRIAGE.minX, Math.min(CARRIAGE.maxX, RIDE.rel + (dx / length) * distance / TILE));
        let y = p.y / TILE + (dy / length) * distance / TILE;
        const atDoor = doorCentres(trainX).some((d) => Math.abs(trainX + rel - d) <= 0.5);
        if (y < CARRIAGE.minY && !(atDoor && frame.doorOpen > 0.8 && (RIDE.phase === "boarded" || RIDE.phase === "docked"))) y = CARRIAGE.minY;
        y = Math.min(CARRIAGE.maxY, y);
        RIDE.rel = rel;
        next = { x: (trainX + rel) * TILE, y: y * TILE };
        // Stepping back onto the platform: off the train.
        if (y < CARRIAGE.doorY - 0.3) {
          RIDE.active = false;
          if (RIDE.phase === "docked") TRAIN_CALL.at = now - 6500;
          window.dispatchEvent(new CustomEvent("illumed:ride-off"));
        }
      } else if (map.kind === "station") {
        const elapsed = now - TRAIN_CALL.at;
        const distance = WALK_SPEED * speedRef.current * dt * Math.min(1, Math.hypot(dx, dy));
        const length = Math.hypot(dx, dy) || 1;
        const doorX = (p.x + dx / length * distance) / TILE;
        const doorY = (p.y + dy / length * distance) / TILE;
        // Only an open train doorway lets the player cross the solid track edge.
        if (!pausedRef.current && dy !== 0 && p.y / TILE >= 14.4 && doorY >= 14.4 && doorY <= 16 &&
            trainDoorOpenAt(elapsed, map.cols, doorX)) {
          next = { x: doorX * TILE, y: doorY * TILE };
        } else if (p.y / TILE >= 15 && !trainDoorOpenAt(elapsed, map.cols, p.x / TILE)) {
          next = { x: p.x, y: 14.5 * TILE };
        }
      }
      if ((map.art === "london" || isUKScene(map.id)) && !driving && !flying) {
        const traffic = TRAFFIC_BOXES.filter((box): box is NonNullable<typeof box> => Boolean(box));
        const people = dx || dy ? NPC_SPOTS.map(person => ({ x: person.x, y: person.y })) : [];
        const corrected = nudgePedestrianFromTraffic(map, next, traffic, people);
        if (corrected.collided) {
          next = { x: corrected.x, y: corrected.y };
          target.current = null;
          // Riding into traffic on a hire bike is a crash: the ambulance comes for you.
          if (bikeNow.current && !pausedRef.current && (dx || dy) && now > bumpUntil) window.dispatchEvent(new CustomEvent("illuminated:vehicle-crash", { detail: { damage: 60, speed: 1, bike: bikeNow.current } }));
          if (now > bumpUntil) {
            bumpUntil = now + 1_500;
            myChat.current = { text: "Oof! Watch the road.", until: Date.now() + 1_800 };
            meEl.current?.animate([{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }, { translate: "0 -5px" }, { translate: "0 0" }], { duration: 450, easing: "ease-out", composite: "add" });
            play("door", soundOn());
          }
        }
      }
      if (!pausedRef.current && !flying && (dx || dy)) {
        const wrapped = driving ? freeRoadLoop(map, next, driven?.heading ?? p.heading, obstacles) : (loopRoadPosition(map.id, next.x, next.y) ?? (map.kind === "city" || map.kind === "campus" ? edgeLoop(map, next.x, next.y) : null));
        if (wrapped && (driving ? vehicleFits(map, { ...wrapped, heading: driven?.heading ?? p.heading }, true) : !blocked(map, wrapped.x, wrapped.y))) {
          next = wrapped;
          target.current = null;
          window.dispatchEvent(new Event("illuminated:road-loop"));
        }
      }
      const moved = next.x !== p.x || next.y !== p.y;
      if ((dx || dy) && !moved) target.current = null;
      if (dx) p.d = dx > 0 ? 1 : -1;
      if (p.walking && !moved) stopped();
      if (RIDE.active && map.kind === "station" && p.walking && !(dx || dy)) stopped();
      p.x = next.x;
      p.y = next.y;
      if (driven) {
        p.heading = driven.heading;
        p.speed = driven.speed;
      }
      // Traffic: step into a car or bus and you get bumped back onto the pavement.
      PLAYER.x = p.x;
      PLAYER.y = p.y;
      // Climbing the stairs raises you; past halfway you're upstairs.
      const rise = elevationAt(map, p.x, p.y, PLAYER.level);
      PLAYER.z = flying ? 3.2 : rise.z;
      PLAYER.level = flying ? PLAYER.level : rise.level;
      Object.assign(PLAYER_VEHICLE, { active: driving && (map.art === "london" || isUKScene(map.id)), x: p.x, y: p.y, heading: p.heading, speed: p.speed, length: carRef.current?.startsWith("bus:") ? BUS_LENGTH : CAR_LENGTH, width: carRef.current?.startsWith("bus:") ? BUS_WIDTH : CAR_WIDTH });
      p.walking = moved;
      // On a moving train you only walk when you choose to.
      if (RIDE.active && map.kind === "station") p.walking = Boolean(dx || dy) && !pausedRef.current;
      // Driving: turn the car sprite to face where you're going.
      const cs = is3d ? null : meEl.current?.querySelector<HTMLElement>(".car-sprite");
      if (cs?.dataset.car) {
        const facingX = Math.cos(p.heading), facingY = Math.sin(p.heading);
        cs.dataset.dir = Math.abs(facingX) > Math.abs(facingY) ? (facingX > 0 ? "E" : "W") : facingY > 0 ? "S" : "N";
        const key = `${cs.dataset.car}-${cs.dataset.dir ?? "E"}`;
        const m = (MOVERS as Record<string, { w: number; h: number; ax: number; ay: number }>)[key];
        if (m && cs.dataset.key !== key) {
          cs.dataset.key = key;
          cs.style.backgroundImage = `url(/world/movers/${key}.webp)`;
          const scale = CAR_LENGTH / 1.8;
          cs.style.width = `${m.w}px`;
          cs.style.height = `${m.h}px`;
          cs.style.transform = `translate(${-m.ax}px, ${-m.ay}px) scale(${scale})`;
          cs.style.transformOrigin = `${m.ax}px ${m.ay}px`;
        }
      }
      reportMove(p.x, p.y, p.d, moved, carRef.current, p.heading);

      const vp = viewport.current;
      if (!is3d && vp && layer.current) {
        const scale = Math.max(zoom, vp.clientWidth / map.width, vp.clientHeight / map.height);
        activeZoom.current = scale;
        const vw = vp.clientWidth / scale;
        const vh = vp.clientHeight / scale;
        const tx = map.width < vw ? (map.width - vw) / 2 : Math.max(0, Math.min(map.width - vw, p.x - vw / 2));
        const ty = map.height < vh ? (map.height - vh) / 2 : Math.max(0, Math.min(map.height - vh, p.y - vh / 2));
        // Smooth camera follow (snaps on the first frame).
        const k = Number.isNaN(cam.x) || reduced ? 1 : 1 - Math.exp(-dt * 7);
        cam.x = Number.isNaN(cam.x) ? tx : cam.x + (tx - cam.x) * k;
        cam.y = Number.isNaN(cam.y) ? ty : cam.y + (ty - cam.y) * k;
        layer.current.style.transform = `translate3d(${-Math.round(cam.x * scale)}px, ${-Math.round(cam.y * scale)}px, 0) scale(${scale})`;
        camRef.current = { x: cam.x, y: cam.y };
        const fctx = fxCanvas.current?.getContext("2d");
        if (fctx) fctx.setTransform(zoom, 0, 0, zoom, 0, 0);
        if (fctx && !is3d) drawFx(fctx, fx, { x: Math.round(cam.x), y: Math.round(cam.y) }, vw, vh, now, dt, { x: p.x, y: p.y, walking: moved }, phaseRef.current, reduced);
      }
      // Ambient sound: footsteps, and birdsong outdoors.
      if (moved && !driving && now - lastStep > 330) {
        lastStep = now;
        play("step", soundOn());
      }
      if (map.kind !== "office" && phaseRef.current !== "night" && now > nextChirp) {
        nextChirp = now + 4000 + Math.random() * 7000;
        play("chirp", soundOn());
      }
      // Each figure turns smoothly towards where it's heading, and its walk cycle
      // advances with the distance covered, so fists swing in time with the feet.
      const place = (el: HTMLDivElement | null | undefined, key: string, x: number, y: number, vx: number, vy: number, walking: boolean) => {
        if (is3d || !el) return;
        el.style.transform = `translate3d(${x - SPRITE_W / 2}px, ${y - SPRITE_H / 2 - 4}px, 0)`;
        el.style.zIndex = String(Math.round(y));
        const a = anim.get(key) ?? { ang: Math.PI, phase: 0, walk: 0 };
        const speed = Math.hypot(vx, vy);
        if (speed > 0.05) {
          const want = Math.atan2(vx, -vy);
          let diff = want - a.ang;
          diff = Math.atan2(Math.sin(diff), Math.cos(diff));
          a.ang += reduced ? diff : diff * (1 - Math.exp(-dt * 14));
        }
        a.walk += ((walking ? 1 : 0) - a.walk) * (1 - Math.exp(-dt * 10));
        if (walking) a.phase += dt * 11;
        anim.set(key, a);
        poseWorldFigure(el, a.ang, reduced ? 0 : a.phase, reduced ? 0 : a.walk, reduced ? 0 : now);
      };
      place(meEl.current, "me", p.x, p.y, moved ? dx : 0, moved ? dy : 0, moved);
      if (!is3d && map.art && layer.current && now - lastFade > 120) {
        lastFade = now;
        fadeArtProps(layer.current, p.x, p.y);
      }
      const t = Date.now();
      if (meBubble.current) meBubble.current.classList.toggle("hidden", !myChat.current || myChat.current.until < t);

      const ease = 1 - Math.exp(-dt * 12);
      for (const rp of players.current.values()) {
        const ox = rp.x;
        const oy = rp.y;
        const shown = shownMove(rp.trail ?? NO_TRAIL, now);
        if (shown) { rp.x = shown.x; rp.y = shown.y; rp.heading = shown.heading; }
        else { rp.x += (rp.tx - rp.x) * ease; rp.y += (rp.ty - rp.y) * ease; }
        const walking = shown?.moving ?? Math.hypot(rp.x - ox, rp.y - oy) > 0.3;
        rp.walking = walking;
        place(els.current.get(rp.id), rp.id, rp.x, rp.y, rp.x - ox, rp.y - oy, walking);
        const b = bubbles.current.get(rp.id);
        if (b) {
          const show = rp.chat && rp.chat.until > t;
          b.classList.toggle("hidden", !show);
          if (show && b.textContent !== rp.chat!.text) b.textContent = rp.chat!.text;
        }
      }

      const portal = portalAt(levelMap(map, PLAYER.level), p.x, p.y);
      if (!pausedRef.current && moved && dy > 0 && map.kind === "station" && !RIDE.active &&
          canBoardTrain(now - TRAIN_CALL.at, map.cols, p.x / TILE, p.y / TILE)) {
        const boardingPortal = map.portals.find(item => item.id === "board");
        if (boardingPortal) {
          target.current = null;
          keys.current.clear();
          stick.current = { x: 0, y: 0 }; thumb.current = { x: 0, y: 0 };
          portalCallback.current(boardingPortal);
        }
      }
      if (portal?.to.kind === "map" && moved && !pausedRef.current && !stepIn.current && now > portalCooldown.current) {
        const enters = driving || map.kind !== "city" || dy < -.05;
        if (enters) {portalCooldown.current=now+2500;if(driving||!hasFrontDoor(map,portal))portalCallback.current(portal);else stepIn.current={portal,x:p.x,y:p.y,at:now};}
      }
      if (portal?.id !== nearRef.current?.id) {
        nearRef.current = portal;
        setNear(portal);
      }
      const room = roomAt(map, p.x, p.y);
      if (room !== roomRef.current) {
        roomRef.current = room;
        onRoom?.(room);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); PLAYER_VEHICLE.active = false; };
  }, [map, players, reportMove, stopped, onRoom, zoom, is3d]);

  const closeSheet = useCallback(() => setSheet(false), []);
  // B opens the emote wheel.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code !== "KeyB" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || pausedRef.current) return;
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]")) return;
      setSheet((open) => !open);
    };
    const open = () => { if (!pausedRef.current) setSheet(true); };
    window.addEventListener("keydown", key);
    window.addEventListener("illumed:emotes", open);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("illumed:emotes", open); };
  }, []);
  const sayIt = (id: string) => {
    const text = chatText(id);
    if (!text) return;
    doActivity("wave");
    myChat.current = { text, until: Date.now() + 4500 };
    if (meBubble.current) meBubble.current.textContent = text;
    say(id);
    const move = REACTION_MOVE[id];
    if (move) window.dispatchEvent(new CustomEvent("illumed:emote", { detail: { id: move } }));
    setSheet(false);
  };

  const area = useCityArea(map.id === "city");
  const status = offlinePreview ? {text:"Offline preview",dot:"#83ca9d"} : STATUS[world.status];
  // Local video capture only: lets a script add simulated players (development builds).
  const [, crowdTick] = useState(0);
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const w = window as unknown as { __crowd?: Record<string, unknown> };
    w.__crowd = { ...(w.__crowd ?? {}), players: players.current, me: pos.current, look: npcLook, others: getOthers3d, rerender: () => crowdTick(n => n + 1) };
  }, [players, getOthers3d]);
  // Friends within talking range, for proximity voice (checked twice a second).
  const [nearby, setNearby] = useState<string[]>([]);
  useEffect(() => {
    if (serverId === "solo") return;
    const timer = window.setInterval(() => {
      const ids = [...players.current.values()].filter(rp => !hidden.has(rp.id) && Math.hypot(rp.x - PLAYER.x, rp.y - PLAYER.y) < VOICE_RANGE).map(rp => rp.id).sort();
      setNearby(prev => (prev.join() === ids.join() ? prev : ids));
    }, 500);
    return () => window.clearInterval(timer);
  }, [serverId, hidden, players]);
  // Retain bounded 2D sprites while moving; positions update outside React.
  const others = [...players.current.values()].filter(p => !hidden.has(p.id)).slice(0,VISIBLE_PLAYERS);

  return (
    <div
      ref={viewport}
      className="relative h-full w-full touch-none overflow-hidden bg-[#0d1726] select-none"
    >
      <div
        ref={layer}
        data-world
        className="pointer-events-none absolute top-0 left-0 hidden origin-top-left will-change-transform"
        style={{ width: map.width, height: map.height }}
      >
        {!is3d && (map.kind === "home" ? <HomeFloorPlan map={map} /> : map.art ? <ArtScenery map={map} night={phase === "night"} /> : <Scenery map={map} night={phase === "night" && map.kind !== "office" && map.kind !== "station"} />)}
        {!is3d && map.kind === "station" && <StationArt map={map} />}
        {map.portals.map((p) => (
          <PortalMarker key={p.id} portal={p} near={near?.id === p.id} />
        ))}
        {others.map((rp) => (
          <button
            key={rp.id}
            type="button"
            className="contents"
            onClick={(e) => {
              e.stopPropagation();
              setPicked(rp);
            }}
            aria-label={`@${rp.username}`}
          >
            <Sprite
              avatar={rp.avatar}
              badge={rp.badge}
              username={rp.username}
              org={rp.org}
              affiliation={rp.affiliation}
              hidden={hidden.has(rp.id)}
              innerRef={(el) => {
                if (el) els.current.set(rp.id, el);
                else els.current.delete(rp.id);
              }}
              bubbleRef={(el) => {
                if (el && !hidden.has(rp.id)) bubbles.current.set(rp.id, el);
                else bubbles.current.delete(rp.id);
              }}
            />
          </button>
        ))}
        <Sprite
          me
          bike={bike}
          car={car}
          avatar={me.avatar}
          badge={me.badge}
          username={me.username}
          org={me.org}
          affiliation={me.affiliation}
          innerRef={(el) => {
            meEl.current = el;
          }}
          bubbleRef={(el) => {
            meBubble.current = el;
          }}
        />
      </div>

      {is3d && graphicsDetected && (
        <World3D
          navigation={navigation}
          immersive={immersive}
          graphics={graphicsTier}
          onSlow={onSlowGraphics}
          map={map}
          avatar={me.avatar}
          car={car}
          badge={me.badge}
          username={me.username}
          affiliation={me.affiliation}
          bike={bike}
          ads={ads}
          onUnavailable={unavailable3d}
          onReady={sceneReady}
          getMe={getMe3d}
          getOthers={getOthers3d}
          getPolice={getPolice}
          nearPortal={nearPortal3d}
          getHomeAction={getHomeAction}
        />
      )}
      {graphicsNote && <div role="status" className="pointer-events-none absolute top-20 left-1/2 z-[100001] -translate-x-1/2 rounded-full bg-[#13203a] px-4 py-2 text-sm font-bold text-white shadow-lg">{graphicsNote}</div>}
      {/* The handover covers this until the new renderer has a usable scene. */}
      {graphicsState === "loading" && <div role="status" className="pointer-events-none absolute inset-0 z-[100000] grid place-items-center bg-[#d6e4df] text-sm font-bold text-[#17302c]">Preparing {map.name}…</div>}
      {graphicsState === "unavailable" && <div className="pointer-events-none absolute inset-0 z-[100000] grid place-items-center bg-[#d6e4df] text-center text-[#17302c]">
        <div className="max-w-sm rounded-3xl border border-[#c8b182]/50 bg-[#f7f1e6]/95 px-6 py-5 shadow-xl">
          <p className="text-sm font-black uppercase tracking-[0.18em]">3D graphics unavailable</p>
          <p className="mt-2 text-sm">This browser or device could not start WebGL. Enable hardware acceleration and reload to play.</p>
        </div>
      </div>}
      {/* The old flat-map lighting overlay is kept mounted for the movement
          adapter, but never painted over the live 3D scene. */}
      <canvas ref={fxCanvas} className="pointer-events-none absolute inset-0 hidden" aria-hidden />
      {!offlinePreview && serverId!=="solo" && <RoomChat meId={me.id} key={`${serverId}:${map.id}`} messages={world.messages} connected={world.status==="live"} onSend={world.sendChat} hidden={hidden} room={map.name} selfId={me.id}/>}
      {!offlinePreview && serverId!=="solo" && <VoiceChat meId={me.id} nearby={nearby} hidden={hidden} trainingRole={trainingRole} trainingPanelOpen={trainingPanelOpen}/>}

      {/* HUD */}
      {map.kind === "station" && <TrainTimes />}
      <HudSlot area="tl" order={0}>
        <button type="button" onClick={onChangeServer} title="Change server" className="hud-card flex min-h-11 max-w-full items-center gap-2.5 px-3 py-1.5 text-left">
          <span className="size-2.5 shrink-0 rounded-full" style={{ background: status.dot }} aria-hidden />
          <span className="min-w-0">
            <span className="block truncate text-sm leading-tight font-black">{area ?? map.name}</span>
            <span className="block truncate text-[11px] leading-tight font-semibold text-[#5b6980]">
              {area ? `${map.name} · ` : ""}{status.text}
              {world.status === "live" && world.ping !== null && ` · ${world.ping} ms`}
              <span className="hidden sm:inline"> · {serverId.startsWith("pw-") ? "Player world" : REGIONS.find(r => r.id === serverById(serverId)?.region)?.name}</span>
            </span>
          </span>
        </button>
      </HudSlot>
      {!offlinePreview && <HudSlot area="tl" order={1}><LearningTracker /></HudSlot>}
      <HudSlot area="tr-tools" order={0}>
          <button
            type="button"
            onClick={() => setRoster(r => (r ? null : [...players.current.values()]))}
            aria-expanded={Boolean(roster)}
            aria-label={`${world.count} here now`}
            title="Who's here"
            className="hud-btn"
            aria-live="polite"
          >
            <Users className="size-[18px]" aria-hidden /> {world.count}
          </button>
          {roster && typeof document !== "undefined" && createPortal(
            <div className="fixed right-3 top-48 z-[100020] w-64 overflow-hidden rounded-2xl bg-white text-[#1d1a4a] shadow-2xl ring-1 ring-black/10">
              <p className="border-b px-4 py-3 text-xs font-black uppercase tracking-wider text-[#5b56c8]">In {map.name} now</p>
              <ul className="max-h-72 overflow-y-auto py-1 text-sm">
                <li className="flex items-center justify-between px-4 py-2 font-bold">
                  @{me.username} <span className="rounded-full bg-[#5b56c8] px-2 py-0.5 text-[10px] text-white">You</span>
                </li>
                {roster.map(rp => {
                  const tiles = Math.round(Math.hypot(rp.tx - pos.current.x, rp.ty - pos.current.y) / TILE);
                  return (
                    <li key={rp.id}>
                      <button type="button" onClick={() => { setPicked(rp); setRoster(null); }} className="flex w-full items-center justify-between px-4 py-2 text-left hover:bg-[#f1f0ff]">
                        <span className="truncate font-bold">@{rp.username}</span>
                        <span className="shrink-0 text-xs text-[#1d1a4a]/60">{hidden.has(rp.id) ? "Hidden" : tiles < 2 ? "Next to you" : `${tiles} m away`}</span>
                      </button>
                    </li>
                  );
                })}
                {!roster.length && <li className="px-4 py-3 text-xs text-[#1d1a4a]/60">Nobody else is here right now. People walking around without a name tag are computer controlled.</li>}
              </ul>
            </div>
,
            document.body,
          )}
      </HudSlot>

      {(world.status === "offline" || world.status === "reconnecting") && (
        <HudSlot area="tc" order={5} className="pointer-events-none"><div className="rounded-full bg-[#ffd166] px-4 py-2 text-sm font-black text-[#0d1726]" role="status">
          {world.status === "offline" ? "You're offline. Keep walking, we'll sync when you're back." : "Reconnecting…"}
        </div></HudSlot>
      )}
      {world.status === "full" && (
        <div className="absolute inset-0 grid place-items-center bg-black/70 p-6 text-center">
          <div>
            <p className="text-xl font-black">This server is full</p>
            <button type="button" onClick={onChangeServer} className="jelly mt-4 rounded-full bg-[#f2d9a6] px-6 py-3 font-black text-[#0d1726]">
              Pick another server
            </button>
          </div>
        </div>
      )}

      {near && map.kind === "station" && near.id === "board" && (
        <HudSlot area="bc" order={6}><p className="pointer-events-none rounded-2xl bg-[#f2d9a6] px-4 py-3 text-center text-xs font-black text-[#0d1726]">
          Wait for the train to stop, then walk through an open red doorway to board.
        </p></HudSlot>
      )}
      {near && !(map.kind === "station" && near.id === "board") && (
        <HudSlot area="bc" order={5}>
          <button
            type="button"
            onClick={enter}
            className="hud-prompt"
          >
            {!touch && <span className="hud-key" aria-hidden>E</span>}<span>{near.label}</span>
          </button>
        </HudSlot>
      )}

      <HudSlot area="bl" order={0}>
        {touch ? <div className="flex items-end gap-2"><Joystick driving={Boolean(car)} onMove={(x, y, run) => {
          thumb.current = { x, y };
          stickRun.current = run;
          if (x || y) target.current = null;
        }} />{car && <button type="button" aria-label="Brake (hold)"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); keys.current.add(" "); }}
          onPointerUp={() => keys.current.delete(" ")} onPointerCancel={() => keys.current.delete(" ")} onContextMenu={(e) => e.preventDefault()}
          className="pointer-events-auto relative z-10 grid size-20 touch-none place-items-center rounded-full border-4 border-[#7a1410] bg-[#e5483d] text-sm font-black text-white shadow-[0_5px_0_#7a1410] select-none active:translate-y-1 active:shadow-none">BRAKE</button>}{gamepadConnected && <span className="max-w-52 rounded-lg bg-black/70 p-2 text-[10px] leading-relaxed text-white"><ControllerLegend driving={Boolean(car)} connected /></span>}</div> : (
          <div className={showControls ? "hud-card max-w-72 px-3 pb-3 text-xs leading-relaxed" : "hud-dock"}><button type="button" aria-expanded={showControls} onClick={()=>setShowControls(v=>!v)} className="hud-btn"><Keyboard className="size-5" aria-hidden />{showControls?"Hide controls":"Controls"}</button>{showControls&&<p>
            {car ? "W / ↑ accelerate · S / ↓ reverse · A D / ← → steer · Space brake" : "W A S D or ↑ ↓ ← → move · E / Enter interact"}
            <span className="mt-1 block"><ControllerLegend driving={Boolean(car)} connected={gamepadConnected} /></span>
          </p>}</div>
        )}
      </HudSlot>
      <HudSlot area="br-nav" order={2} className="static">
          <button
            type="button"
            onClick={() => setSheet((s) => !s)}
            aria-expanded={sheet}
            aria-label="Emotes and phrases"
            title="Emotes (B)"
            className="hud-btn"
          >
            <MessageCircle className="size-5" aria-hidden />
          </button>
      </HudSlot>

      {sheet && <EmoteWheel userId={me.id} onSay={sayIt} onClose={closeSheet} />}
      {picked && (
        <div className="absolute inset-0 grid place-items-center bg-black/60 p-6" onClick={() => setPicked(null)}>
          <div className="w-full max-w-xs rounded-3xl border border-white/10 bg-[#14223a] p-5 text-center" onClick={(e) => e.stopPropagation()}>
            <AvatarFigure avatar={picked.avatar} size={140} showPet={false} className="mx-auto" />
            <p className="mt-2 text-lg font-black">@{picked.username}</p>
            {picked.org && <p className="text-sm font-bold text-[#6bc6ff]">✓ Verified · {picked.org}</p>}
            <div className="mt-4 grid gap-2">
              <button type="button" disabled={Math.hypot(picked.x-PLAYER.x,picked.y-PLAYER.y)>64} onClick={()=>{window.dispatchEvent(new Event("illuminated:nearby"));setPicked(null);}} className="jelly min-h-11 rounded-full bg-[#2b5fd9] py-2.5 font-bold text-white disabled:opacity-40">{Math.hypot(picked.x-PLAYER.x,picked.y-PLAYER.y)>64?"Walk closer to add friend":"Add nearby friend"}</button>
              {picked.org && (
                <a href={`/messages/new?to=${encodeURIComponent(picked.id)}`} className="jelly rounded-full bg-[#f2d9a6] py-2.5 font-black text-[#0d1726]">
                  Ask for advice
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setHidden((h) => {
                    const n = new Set(h);
                    if (n.has(picked.id)) n.delete(picked.id);
                    else n.add(picked.id);
                    return n;
                  });
                  setPicked(null);
                }}
                className="jelly rounded-full bg-[#1b2c48] py-2.5 font-bold"
              >
                {hidden.has(picked.id) ? "Show this player" : "Hide this player"}
              </button>
              <a href={`/contact?topic=safeguarding&about=${encodeURIComponent(picked.username)}`} className="rounded-full py-2 text-sm font-bold text-[#ff7a6b]">
                Report
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
