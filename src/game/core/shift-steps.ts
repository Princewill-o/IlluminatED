/**
 * How far through a job you are, for the bar on the shift card. Taking the order counts as the first
 * step, so the bar is never empty; the handover is the last.
 */
export function shiftSteps(phase: string, needs: readonly string[], collected: readonly string[]) {
  const total = needs.length + 2;
  const ready = needs.filter((n) => collected.includes(n)).length;
  const done = phase === "client" ? 0 : phase === "done" ? total : phase === "paying" ? total - 1 : phase === "collect" ? 1 + ready : 1 + needs.length;
  const left = total - done;
  return { done, total, label: left === 0 ? "Done" : left === 1 ? "Last step" : `${left} to go` };
}
