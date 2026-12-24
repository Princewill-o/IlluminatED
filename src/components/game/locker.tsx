"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import Image from "next/image";
import Link from "next/link";

import { Check, Dices, Footprints, Hand, Lock, RotateCw, Search, Shirt, Undo2 } from "lucide-react";

import type { Facing } from "./character";
import { Character3DPreview, type CharacterAnimation } from "./character-3d-preview";
import { itemPicture } from "./inventory-thumb";
import { play, soundOn } from "./sound";

import { buyItem, saveAvatar } from "@/app/games/actions";
import { notifyPlayerChanged } from "@/components/app/app-shell";
import { usePass } from "@/components/game/season/pass-store";
import { ADVENTURERS, BLENDER_PRESETS } from "@/game/core/adventurers";
import { PREVIEW_AVATAR_KEY, PREVIEW_AVATAR_EVENT, normaliseBlockyAvatar } from "@/game/core/blocky-customization";
import { blockyPieceOutfit, outfitPerks } from "@/game/core/blocky-outfits";
import { CHARACTER_STYLES, applyCharacterStyle } from "@/game/core/character-styles";
import { BRANDS } from "@/game/core/chibi-looks";
import { companyById } from "@/game/core/companies";
import {
  type Avatar,
  COSMETICS,
  type Cosmetic,
  RARITY,
  SETS,
  SLOTS,
  type Slot,
  isFree,
  cosmeticById,
  look,
  unlockLabel,
} from "@/game/core/cosmetics";
import { EMOTE_LIST, emoteClip } from "@/game/core/emotes";
import { characterPreset, kitThumb } from "@/game/core/people-looks";
import { cn } from "@/lib/utils";

const fmt = (n: number) => n.toLocaleString("en-GB");
const HEAD_SLOTS = new Set<Slot>(["head", "eyes", "brows", "mouth", "extras", "hair", "hat", "face"]);
/** Colours that go with a slot, shown as swatches above the grid. */
const DYE: Partial<Record<Slot, Slot>> = { hair: "hairColor", brows: "hairColor", top: "topColor", bottom: "bottomColor", shoes: "shoesColor", body: "skin", eyes: "skin", mouth: "skin" };

/** Equipment squares around the character. */
const EQUIPMENT: { side: "left" | "right"; slot: Slot; label: string }[] = [
  { side: "left", slot: "hat", label: "Headwear" }, { side: "left", slot: "face", label: "Eyewear" }, { side: "left", slot: "top", label: "Top" }, { side: "left", slot: "bottom", label: "Bottoms" }, { side: "left", slot: "shoes", label: "Shoes" },
  { side: "right", slot: "hair", label: "Hair" }, { side: "right", slot: "extras", label: "Beards and details" }, { side: "right", slot: "cape", label: "Back" }, { side: "right", slot: "held", label: "In hand" }, { side: "right", slot: "pet", label: "Pet" },
];
/** Bags of the inventory. */
const BAGS: { slot: Slot; label: string }[] = [
  { slot: "hat", label: "Headwear" }, { slot: "hair", label: "Hair" }, { slot: "top", label: "Tops" }, { slot: "bottom", label: "Bottoms" }, { slot: "shoes", label: "Shoes" }, { slot: "face", label: "Eyewear" },
  { slot: "extras", label: "Beards" }, { slot: "cape", label: "Back" }, { slot: "held", label: "In hand" }, { slot: "pet", label: "Pets" }, { slot: "body", label: "Build" }, { slot: "eyes", label: "Eyes" }, { slot: "brows", label: "Brows" }, { slot: "mouth", label: "Mouth" }, { slot: "brand", label: "Labels" }, { slot: "head", label: "Characters" },
];
const MODEL_IDS = new Set<string>(ADVENTURERS.map((m) => m.id));
const EMPTY = /-(none|auto)$/;
/** Dragging carries the item's id. */
const DRAG = "application/x-illumed-item";

export function Locker({
  initialAvatar,
  initialOwned,
  initialClout,
  canSave,
  userId,
  localPreview = false,
  inGame = false,
  onSaved,
  onClout,
}: {
  initialAvatar: Avatar;
  initialOwned: string[];
  initialClout: number;
  canSave: boolean;
  userId?: string;
  localPreview?: boolean;
  /** Open as a window over the game rather than as its own page. */
  inGame?: boolean;
  onSaved?: (avatar: Avatar) => void;
  onClout?: (clout: number) => void;
}) {
  const [avatar, setAvatar] = useState(() => look(initialAvatar));
  const [saved, setSaved] = useState(() => look(initialAvatar));
  const [facing, setFacing] = useState<Facing>("S");
  const [clip, setClip] = useState<CharacterAnimation>("idle");
  const [owned, setOwned] = useState(() => new Set(initialOwned));
  const [clout, setClout] = useState(initialClout);
  const [bag, setBag] = useState<Slot | "outfits">("hat");
  const [query, setQuery] = useState("");
  const [mineOnly, setMineOnly] = useState(false);
  /** The item under the pointer or last tapped: its card shows below the grid. */
  const [picked, setPicked] = useState<string | null>(null);
  /** The slot of the item being dragged, so the right square lights up. */
  const [dragging, setDragging] = useState<Slot | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!localPreview) return;
    try {
      const raw = localStorage.getItem(PREVIEW_AVATAR_KEY);
      if (raw) { const stored = normaliseBlockyAvatar(JSON.parse(raw)); setAvatar(stored); setSaved(stored); }
    } catch { /* Start with the free character when local settings are unavailable. */ }
  }, [localPreview]);

  const { pass } = usePass(userId ?? "guest");
  const has = (item: Cosmetic) => isFree(item) || owned.has(item.id) || pass.items.includes(item.id);
  const dirty = SLOTS.some(({ slot }) => avatar[slot] !== saved[slot]);
  const trying = SLOTS.map(({ slot }) => cosmeticById(avatar[slot])).filter((item): item is Cosmetic => Boolean(item && !has(item)));

  const wear = (item: Cosmetic) => {
    const preset = BLENDER_PRESETS.find((p) => p.id === item.id);
    // Picking a character sets their skin tone, hair and colours too; each can still be changed after.
    const character = item.slot === "head" ? characterPreset(item.id) : {};
    // A new garment arrives in its own colour.
    const dye = item.slot === "top" ? { topColor: "topcol-auto" } : item.slot === "bottom" ? { bottomColor: "botcol-auto" } : item.slot === "shoes" ? { shoesColor: "shoecol-auto" } : {};
    setAvatar((a) => ({
      ...a,
      ...(preset ? { head: preset.id, top: preset.outfit, hat: "hat-none", face: "face-none", cape: "cape-none", held: "held-none", topColor: "topcol-auto", bottomColor: "botcol-auto", shoesColor: "shoecol-auto" } : {}),
      ...character, ...dye, [item.slot]: item.id,
    }));
    setMessage(null);
    play("click", soundOn());
  };
  const takeOff = (slot: Slot) => {
    const none = COSMETICS.find((c) => c.slot === slot && (c.id.endsWith("-none") || c.id === "hair-bald"));
    if (none) wear(none);
  };
  const drop = (id: string) => { const item = cosmeticById(id); if (item) { setPicked(id); wear(item); } setDragging(null); };

  const randomise = () => {
    setAvatar((current) => {
      const next = { ...current };
      for (const { slot } of [...BAGS.filter((b) => b.slot !== "head" && b.slot !== "brand"), { slot: "hairColor" as Slot }, { slot: "skin" as Slot }, { slot: "topColor" as Slot }, { slot: "bottomColor" as Slot }]) {
        const options = COSMETICS.filter((c) => c.slot === slot && has(c));
        const none = options.find((c) => EMPTY.test(c.id));
        // Most people don't wear a hat, glasses, a beard and a cape all at once.
        next[slot] = none && Math.random() < 0.55 ? none.id : options[Math.floor(Math.random() * options.length)].id;
      }
      return next;
    });
    play("click", soundOn());
  };

  const buy = (item: Cosmetic) =>
    start(async () => {
      const r = await buyItem(item.id);
      if (!r.ok) return setMessage({ tone: "bad", text: r.error });
      setOwned((o) => new Set(o).add(item.id));
      setClout(r.clout);
      onClout?.(r.clout);
      wear(item);
      notifyPlayerChanged();
      play("promote", soundOn());
      setMessage({ tone: "ok", text: `${item.name} is yours. Save to keep it on.` });
    });

  const save = () =>
    start(async () => {
      if (localPreview) {
        try {
          const preview = normaliseBlockyAvatar(avatar);
          localStorage.setItem(PREVIEW_AVATAR_KEY, JSON.stringify(preview));
          window.dispatchEvent(new CustomEvent(PREVIEW_AVATAR_EVENT, { detail: preview }));
          setAvatar(preview); setSaved(preview);
          onSaved?.(preview);
          setMessage({ tone: "ok", text: inGame ? "Saved. You're wearing it now." : "Saved. Open the local game to play with this look." });
        } catch { setMessage({ tone: "bad", text: "Your browser could not save this look. Turn on local storage and try again." }); }
        return;
      }
      const r = await saveAvatar(avatar);
      if (!r.ok) return setMessage({ tone: "bad", text: r.error });
      setSaved(avatar);
      notifyPlayerChanged();
      onSaved?.(avatar);
      setMessage({ tone: "ok", text: inGame ? "Saved. You're wearing it now, and everyone nearby can see it." : "Saved. You'll look like this everywhere in IllumWorld." });
    });

  const items = useMemo(() => {
    if (bag === "outfits") return [];
    const words = query.trim().toLowerCase();
    return COSMETICS.filter((c) => c.slot === bag && (bag !== "head" || (MODEL_IDS.has(c.id) && !c.id.includes("-classic-"))) && (!words || c.name.toLowerCase().includes(words)));
  }, [bag, query]);
  const shown = mineOnly ? items.filter(has) : items;
  const dye = bag === "outfits" ? undefined : DYE[bag];
  const focus: Slot | null = bag === "outfits" ? null : bag;
  const card = cosmeticById(picked ?? "") ?? (focus ? cosmeticById(avatar[focus]) : undefined);

  const equipment = (side: "left" | "right") => (
    <div className="flex flex-col gap-2">
      {EQUIPMENT.filter((e) => e.side === side).map(({ slot, label }) => {
        const item = cosmeticById(avatar[slot]);
        const empty = !item || EMPTY.test(item.id);
        return (
          <button
            key={slot}
            type="button"
            title={empty ? label : `${label}: ${item.name}`}
            aria-label={empty ? `${label}: empty` : `${label}: ${item.name}`}
            aria-pressed={bag === slot}
            onClick={() => { setBag(slot); setQuery(""); setPicked(empty ? null : item.id); }}
            onDoubleClick={() => takeOff(slot)}
            onDragOver={(e) => { if (e.dataTransfer.types.includes(DRAG)) e.preventDefault(); }}
            onDrop={(e) => { e.preventDefault(); drop(e.dataTransfer.getData(DRAG)); }}
            className={cn("inv-slot size-[3.25rem] sm:size-16", bag === slot && "inv-slot--on", dragging === slot && "inv-slot--target")}
          >
            {empty ? <span className="px-1 text-center text-[10px] leading-tight font-bold text-[#5d6b84] dark:text-[#93a3c0]">{label}</span> : <ItemPicture item={item} />}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(380px,440px)_1fr] lg:gap-7">
      <section aria-label="Your character" className={cn("min-w-0 lg:sticky lg:self-start", inGame ? "lg:top-0" : "lg:top-6")}>
        <div className="inv-panel p-3 sm:p-4">
          <div className="flex items-stretch gap-2 sm:gap-3">
            {equipment("left")}
            <div
              className={cn("relative min-w-0 flex-1 overflow-hidden rounded-2xl bg-gradient-to-b from-[#9cc3ff] to-[#e6effe] dark:from-[#22385c] dark:to-[#152238]", dragging && "ring-4 ring-[#ffcf4a]")}
              onDragOver={(e) => { if (e.dataTransfer.types.includes(DRAG)) e.preventDefault(); }}
              onDrop={(e) => { e.preventDefault(); drop(e.dataTransfer.getData(DRAG)); }}
            >
              <div className="absolute inset-0"><Character3DPreview avatar={avatar} facing={facing} clip={clip} focus={focus && HEAD_SLOTS.has(focus) && focus !== "head" ? "head" : "full"} className="size-full" /></div>
            </div>
            {equipment("right")}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StageButton label="Turn round" onClick={() => setFacing((f) => ({ S: "W", W: "N", N: "E", E: "S" } as const)[f])}><RotateCw className="size-4" aria-hidden /></StageButton>
            <StageButton label="Walk" on={clip === "walk"} onClick={() => setClip((c) => (c === "walk" ? "idle" : "walk"))}><Footprints className="size-4" aria-hidden /></StageButton>
            <StageButton label="Wave" on={clip === "emote:wave"} onClick={() => { setFacing("S"); setClip((c) => (c === "emote:wave" ? "idle" : "emote:wave")); }}><Hand className="size-4" aria-hidden /></StageButton>
            <label className="min-w-0 flex-1">
              <span className="sr-only">Try a move</span>
              <select value={clip} onChange={(e) => setClip(e.target.value as CharacterAnimation)} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm font-bold">
                {(["idle", "walk", "run", "jump", "climb"] as const).map((move) => <option key={move} value={move}>{move === "idle" ? "Standing" : move[0].toUpperCase() + move.slice(1)}</option>)}
                <optgroup label="Emotes">{EMOTE_LIST.map((e) => <option key={e.id} value={emoteClip(e.id)}>{e.label}</option>)}</optgroup>
              </select>
            </label>
            <StageButton label="Surprise me" onClick={randomise}><Dices className="size-4" aria-hidden /></StageButton>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button type="button" onClick={save} disabled={!dirty || pending || (!canSave && !localPreview) || trying.length > 0}
            className="h-12 flex-1 rounded-xl bg-[#2457cb] px-5 font-extrabold text-white transition hover:bg-[#1c48ad] active:scale-[.98] disabled:bg-secondary disabled:text-muted-foreground">
            {dirty ? "Save character" : "Saved"}
          </button>
          {dirty && <button type="button" onClick={() => { setAvatar(saved); setMessage(null); }} className="inline-flex h-12 items-center gap-2 rounded-xl border border-border px-4 font-bold"><Undo2 className="size-4" aria-hidden /> Undo</button>}
        </div>
        {trying.length > 0 && <p className="mt-3 text-sm font-bold text-ink-sun">You&apos;re trying on {trying.map((i) => i.name).join(", ")}. Get {trying.length > 1 ? "them" : "it"} first, or undo.</p>}
        {message && <p role="status" className={cn("mt-3 text-sm font-bold", message.tone === "ok" ? "text-ink-mint" : "text-ink-coral")}>{message.text}</p>}
        {localPreview && inGame ? null : localPreview ? <Link href="/games/city-showcase?map=city" className="mt-3 inline-block text-sm font-bold underline underline-offset-4">Play with this character</Link> : !canSave && <p className="mt-3 text-sm text-ink-sun">Saving isn&apos;t switched on yet. You can still try things on.</p>}
      </section>

      <section aria-label="Inventory" className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-extrabold">Inventory</h2>
          {!localPreview && <p className="font-extrabold tabular-nums">{fmt(clout)} Clout</p>}
        </div>
        <div role="tablist" aria-label="Item types" className="-mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-wrap lg:px-0">
          {[...BAGS, { slot: "outfits" as const, label: "Whole outfits" }].map(({ slot, label }) => (
            <button key={slot} type="button" role="tab" aria-selected={bag === slot} onClick={() => { setBag(slot); setPicked(null); setQuery(""); }}
              className={cn("h-11 shrink-0 rounded-xl px-3.5 text-sm font-bold transition", bag === slot ? "bg-foreground text-background" : "bg-secondary hover:bg-accent")}>{label}</button>
          ))}
        </div>

        {bag === "outfits" ? (
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {CHARACTER_STYLES.map((style) => {
              const wearing = Object.entries(style.wear).every(([key, value]) => avatar[key as Slot] === value);
              return (
                <li key={style.id}>
                  <button type="button" aria-pressed={wearing} onClick={() => { setAvatar((current) => applyCharacterStyle(current, style.id)); setMessage(null); play("click", soundOn()); }}
                    className={cn("inv-slot h-full w-full flex-col !items-stretch p-2 text-left", wearing && "inv-slot--worn")}>
                    <Image src={kitThumb(`look-${style.id}`)} alt="" width={176} height={220} className="mx-auto h-40 w-auto object-contain" />
                    <span className="mt-1 block text-sm font-extrabold">{style.name}</span>
                    <span className="block text-xs leading-4 text-muted-foreground">{style.collection}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <>
            {dye && <Swatches label={dye === "skin" ? "Skin tone" : "Colour"} items={COSMETICS.filter((c) => c.slot === dye)} value={avatar[dye]} has={has} onPick={(c) => { setPicked(has(c) ? null : c.id); wear(c); }} />}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="relative min-w-0 flex-1 sm:max-w-xs">
                <span className="sr-only">Search {BAGS.find((b) => b.slot === bag)?.label}</span>
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className="h-11 w-full rounded-xl border border-border bg-background pr-3 pl-9 text-sm" />
              </label>
              <label className="flex min-h-11 items-center gap-2 text-sm font-bold"><input type="checkbox" checked={mineOnly} onChange={(e) => setMineOnly(e.target.checked)} className="size-5" /> Only what I own</label>
            </div>
            <div className="inv-panel mt-3 p-2 sm:p-3">
              <ul className="grid max-h-[min(58vh,34rem)] grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-1.5 overflow-y-auto sm:grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))]">
                {shown.map((item) => {
                  const mine = has(item), wearing = avatar[item.slot] === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        draggable
                        title={item.name}
                        aria-label={`${item.name}${wearing ? ", wearing" : mine ? "" : item.unlock ? ", locked" : `, ${fmt(item.price)} Clout`}`}
                        aria-pressed={wearing}
                        onDragStart={(e) => { e.dataTransfer.setData(DRAG, item.id); e.dataTransfer.effectAllowed = "copy"; setDragging(item.slot); }}
                        onDragEnd={() => setDragging(null)}
                        onFocus={() => setPicked(item.id)}
                        onPointerEnter={(e) => { if (e.pointerType === "mouse") setPicked(item.id); }}
                        onClick={() => { setPicked(item.id); if (wearing && !EMPTY.test(item.id)) takeOff(item.slot); else wear(item); }}
                        className={cn("inv-slot aspect-square w-full", wearing && "inv-slot--worn")}
                      >
                        <ItemPicture item={item} dim={!mine && Boolean(item.unlock)} />
                        {wearing && <span className="absolute top-1 right-1 grid size-5 place-items-center rounded-md bg-[#2457cb] text-white"><Check className="size-3.5" strokeWidth={3} aria-hidden /></span>}
                        {!mine && <span className="absolute right-1 bottom-1 inline-flex items-center gap-0.5 rounded-md bg-[#14233b] px-1.5 py-0.5 text-[10px] font-extrabold text-white tabular-nums">{item.unlock ? <Lock className="size-3" aria-hidden /> : fmt(item.price)}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {!shown.length && <p className="p-6 text-center text-sm text-muted-foreground">Nothing here matches. Clear the search or show everything.</p>}
            </div>
            {card && <ItemCard item={card} mine={has(card)} wearing={avatar[card.slot] === card.id} busy={pending} canBuy={canSave && clout >= card.price} short={Math.max(0, card.price - clout)} onWear={() => wear(card)} onRemove={() => takeOff(card.slot)} onBuy={() => buy(card)} />}
          </>
        )}
      </section>
    </div>
  );
}

function StageButton({ label, on, onClick, children }: { label: string; on?: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} aria-label={label} title={label} aria-pressed={on} className={cn("grid size-11 place-items-center rounded-xl border border-border transition active:scale-95", on ? "bg-foreground text-background" : "bg-background hover:bg-accent")}>{children}</button>;
}

/** Details of one item, like a tooltip that also works by touch and keyboard. */
function ItemCard({ item, mine, wearing, busy, canBuy, short, onWear, onRemove, onBuy }: { item: Cosmetic; mine: boolean; wearing: boolean; busy: boolean; canBuy: boolean; short: number; onWear: () => void; onRemove: () => void; onBuy: () => void }) {
  const rarity = RARITY[item.rarity], outfit = blockyPieceOutfit(item.id), empty = EMPTY.test(item.id);
  return (
    <div className="mt-3 flex min-h-[5.5rem] flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-3 pr-4">
      <span className="inv-slot size-16 shrink-0"><ItemPicture item={item} /></span>
      <div className="min-w-40 flex-1">
        <p className="text-lg leading-tight font-extrabold">{item.name}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          <span className="mr-2 inline-flex items-center gap-1.5 font-bold text-foreground"><span className="size-2.5 rounded-sm" style={{ background: rarity.color }} aria-hidden />{rarity.label}</span>
          {outfit?.description ?? (item.set && SETS[item.set] ? `Part of the ${SETS[item.set]} set` : null)}
        </p>
        {outfit && <p className="mt-0.5 text-xs font-bold text-ink-mint">{outfitPerks(item.id).label}</p>}
        {!mine && item.unlock && <p className="mt-0.5 text-sm font-bold">{unlockLabel(item.unlock, (id) => companyById(id)?.name ?? id)}</p>}
      </div>
      {!mine && !item.unlock ? (
        <button type="button" onClick={onBuy} disabled={busy || !canBuy} className="h-11 rounded-xl bg-[#ffcf4a] px-5 font-extrabold text-[#14233b] active:scale-95 disabled:opacity-50">{short > 0 ? `${fmt(short)} Clout short` : `Get for ${fmt(item.price)} Clout`}</button>
      ) : wearing ? (
        !empty && <button type="button" onClick={onRemove} className="h-11 rounded-xl border border-border px-5 font-bold">Take off</button>
      ) : <button type="button" onClick={onWear} className="h-11 rounded-xl bg-foreground px-5 font-extrabold text-background">{mine ? "Wear" : "Try on"}</button>}
    </div>
  );
}

/** A picture of the item, drawn from the 3D piece itself once its square is on screen. */
function ItemPicture({ item, dim = false }: { item: Cosmetic; dim?: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const label = item.slot === "brand" ? BRANDS[item.id] : undefined;
  const swatch = item.slot === "brand" || item.slot === "skin" || item.slot.endsWith("Color") || item.id.endsWith("-none");
  const model = item.slot === "head" ? kitThumb(item.id) : null;
  useEffect(() => {
    if (swatch || model) return;
    setUrl(null);
    let stop = () => {};
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      stop = itemPicture(item.id, setUrl);
    }, { rootMargin: "120px" });
    if (box.current) seen.observe(box.current);
    return () => { seen.disconnect(); stop(); };
  }, [item.id, swatch, model]);
  return (
    <span ref={box} className={cn("grid size-full place-items-center overflow-hidden", dim && "opacity-55 grayscale")} aria-hidden>
      {label ? <span className="rounded-md px-1.5 py-1 text-[11px] font-black" style={{ background: label.bg, color: label.fg }}>{label.text}</span>
        : model ? <Image src={model} alt="" width={72} height={90} className="h-full w-auto object-contain" />
        : item.id.endsWith("-none") ? <span className="text-[10px] font-bold text-[#5d6b84] dark:text-[#93a3c0]">None</span>
        : swatch ? <span className="size-2/3 rounded-lg" style={{ background: item.color }} />
        // eslint-disable-next-line @next/next/no-img-element -- a picture made in the browser, not a file
        : url ? <img src={url} alt="" draggable={false} className="size-full object-contain" />
        : url === "" ? <span className="size-1/2 rounded-lg" style={{ background: item.color ?? "#9aa7bd" }} />
        : <Shirt className="size-5 animate-pulse text-[#9aa7bd]" />}
    </span>
  );
}

function Swatches({ label, items, value, has, onPick }: { label: string; items: Cosmetic[]; value: string; has: (c: Cosmetic) => boolean; onPick: (c: Cosmetic) => void }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      <span className="mr-2 text-sm font-bold">{label}</span>
      {items.map((c) => {
        const on = value === c.id;
        return (
          <button key={c.id} type="button" onClick={() => onPick(c)} aria-label={`${c.name}${has(c) ? "" : `, ${fmt(c.price)} Clout`}`} aria-pressed={on} title={c.name}
            className={cn("relative grid size-11 place-items-center rounded-xl border-2 transition active:scale-90", on ? "border-foreground" : "border-transparent hover:border-border")}>
            <span className="size-8 rounded-lg shadow-[inset_0_0_0_1px_rgb(0_0_0/.14)]" style={{ background: c.color ?? "conic-gradient(#c8322d, #ffd166, #4f9a46, #2b5fd9, #7a5ce6, #c8322d)" }} />
            {!has(c) && <Lock className="absolute right-0.5 bottom-0.5 size-3.5 rounded bg-white p-px text-[#14233b]" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}
