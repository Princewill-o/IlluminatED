function result(banked, weight, target) {
  if (
    !Number.isFinite(target) ||
    target < 0 ||
    target > 100 ||
    weight > 100.000001
  )
    throw Error("Check weights and target.");
  return {
    banked,
    weight,
    current: weight ? (banked * 100) / weight : null,
    need:
      weight > 99.999999
        ? null
        : Math.max(0, ((target - banked) * 100) / (100 - weight)),
  };
}
export function grade(m, target) {
  let total = 0,
    weight = 0,
    banked = 0;
  for (const a of m.marks) {
    if (
      !Number.isFinite(a.weight) ||
      a.weight <= 0 ||
      (total += a.weight) > 100.000001
    )
      throw Error("Assessment weights must fit within 100%.");
    if (a.score === null) continue;
    if (!Number.isFinite(a.score) || a.score < 0 || a.score > 100)
      throw Error("Enter a mark from 0 to 100.");
    weight += a.weight;
    banked += (a.weight * a.score) / 100;
  }
  return result(banked, weight, target);
}
export function degree(modules, target, previous = 0, share = 0) {
  if (
    share < 0 ||
    share >= 100 ||
    previous < 0 ||
    previous > 100 ||
    !Number.isFinite(previous + share)
  )
    throw Error("Check year weights.");
  const credits = modules.reduce((sum, m) => sum + m.credits, 0);
  let banked = (previous * share) / 100,
    weight = share;
  for (const m of modules) {
    if (!Number.isFinite(m.credits) || m.credits <= 0)
      throw Error("Enter positive credits.");
    const g = grade(m, target),
      factor = (m.credits / credits) * (1 - share / 100);
    banked += g.banked * factor;
    weight += g.weight * factor;
  }
  return result(banked, weight, target);
}
export function readiness(m) {
  return m.cards.some((c) => c.tries)
    ? (100 * m.cards.filter((c) => c.correct).length) / m.cards.length
    : null;
}
export function plan(m, now = Date.now()) {
  const priority = (c) =>
    !c.tries ? 1 : !c.correct ? 0 : c.due <= now ? 2 : 3;
  return [...m.cards].sort(
    (a, b) => priority(a) - priority(b) || (a.due || 0) - (b.due || 0),
  );
}
