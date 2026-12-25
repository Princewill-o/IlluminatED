/** How far the thumb can wander from the middle before anything happens, as a share of the reach. */
const DEAD = 0.12;
/** Full walking speed arrives before the rim, so nobody has to strain for it. */
const FULL = 0.82;
/** Pushing well past the rim runs. Letting back inside `KEEP` walks again. */
const RUN = 1.5, KEEP = 1.2;

/** Turns a thumb's distance from the middle of the stick into a direction, a strength from 0 to 1, and a run. */
export function stickVector(dx: number, dy: number, reach: number, running = false) {
  const far = Math.hypot(dx, dy) / Math.max(1, reach);
  if (far < DEAD) return { x: 0, y: 0, run: false, knobX: dx, knobY: dy };
  const angle = Math.atan2(dy, dx);
  const strength = Math.min(1, (far - DEAD) / (FULL - DEAD));
  const knob = Math.min(1, far) * reach;
  return { x: Math.cos(angle) * strength, y: Math.sin(angle) * strength, run: far > (running ? KEEP : RUN), knobX: Math.cos(angle) * knob, knobY: Math.sin(angle) * knob };
}

/** Where the stick's middle goes for a thumb that lands at x, y: under it, but never off the glass. */
export function stickCentre(x: number, y: number, size: number, width: number, height: number, inset = 8) {
  const half = size / 2 + inset;
  return { x: Math.max(half, Math.min(width - half, x)), y: Math.max(half, Math.min(height - half, y)) };
}
