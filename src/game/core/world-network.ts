/** Client budgets; the database independently enforces room/project admission. */
export const ROOM_CAPACITY = 5;
export const MOVE_INTERVAL_MS = 120;
export const PRESENCE_INTERVAL_MS = 16000;
export const VISIBLE_PLAYERS = 12;
export const VISIBLE_RADIUS = 32 * 28;

/** Bound model/nameplate allocation, even if a faulty transport supplies a huge roster. */
export function nearbyPlayers<T extends { id: string; x: number; y: number }>(
  players: Iterable<T>,
  origin: { x: number; y: number },
  hidden: Set<string>,
): T[] {
  return [...players]
    .filter(
      (p) =>
        !hidden.has(p.id) &&
        Math.hypot(p.x - origin.x, p.y - origin.y) <= VISIBLE_RADIUS,
    )
    .sort(
      (a, b) =>
        Math.hypot(a.x - origin.x, a.y - origin.y) -
          Math.hypot(b.x - origin.x, b.y - origin.y) ||
        a.id.localeCompare(b.id),
    )
    .slice(0, VISIBLE_PLAYERS);
}

/**
 * Smooth movement for other players. Positions arrive about eight times a second and never quite
 * evenly, so they are kept as a short timed trail and shown slightly in the past, moving steadily
 * between two known points instead of chasing the latest one.
 */
export const SHOW_BEHIND_MS = 200;
const CARRY_ON_MS = 180, JUMP_PX = 32 * 7, TRAIL = 12;
export interface TrailPoint { x: number; y: number; heading: number; t: number }
export interface MotionTrail { points: TrailPoint[] }

export function heardMove(trail: MotionTrail, x: number, y: number, heading: number, now: number) {
  const { points } = trail, last = points.at(-1);
  // Further than anyone can travel between two messages: they took a door or a lift, so don't slide them there.
  if (last && Math.hypot(x - last.x, y - last.y) > JUMP_PX) points.length = 0;
  // After standing still, set off from the old spot now rather than when it was last heard.
  else if (last && now - last.t > MOVE_INTERVAL_MS * 2.5) points.push({ ...last, t: now - MOVE_INTERVAL_MS });
  points.push({ x, y, heading, t: now });
  if (points.length > TRAIL) points.splice(0, points.length - TRAIL);
}

/** Where they are drawn now, and whether they are on the move. Null until something has been heard. */
export function shownMove(trail: MotionTrail, now: number): { x: number; y: number; heading: number; moving: boolean } | null {
  const { points } = trail, last = points.at(-1);
  if (!last) return null;
  const at = now - SHOW_BEHIND_MS;
  let i = points.length - 1;
  while (i > 0 && points[i].t > at) i--;
  const a = points[i], b = points[i + 1];
  if (a.t > at) return { ...pick(a), moving: false };
  if (b) {
    const k = (at - a.t) / Math.max(1, b.t - a.t), turn = Math.atan2(Math.sin(b.heading - a.heading), Math.cos(b.heading - a.heading));
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, heading: a.heading + turn * k, moving: Math.hypot(b.x - a.x, b.y - a.y) > 0.5 };
  }
  // A late message: keep the same pace very briefly, then wait.
  const before = points[i - 1];
  // Two equal points mean they told us they stopped.
  if (!before || at - a.t > CARRY_ON_MS) return { ...pick(a), moving: false };
  const k = (at - a.t) / Math.max(1, a.t - before.t);
  const moving = Math.hypot(a.x - before.x, a.y - before.y) > 0.5;
  return { x: a.x + (a.x - before.x) * k, y: a.y + (a.y - before.y) * k, heading: a.heading, moving };
}
const pick = (p: TrailPoint) => ({ x: p.x, y: p.y, heading: p.heading });
