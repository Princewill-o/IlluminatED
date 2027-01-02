import { recall } from "./import.mjs";

// Each checkpoint is independent, so a denied file cannot discard earlier modules.
export async function syncCourses({
  provider,
  modules,
  list,
  grades,
  read,
  save,
  progress,
  signal,
}) {
  const stats = {
    courses: 0,
    imported: 0,
    unchanged: 0,
    failed: 0,
    gradeErrors: 0,
    marks: 0,
  };
  async function* pages(params) {
    let cursor;
    for (let page = 1; page <= 100; page++) {
      signal.throwIfAborted();
      const result = await list({ ...params, page, cursor });
      yield* result.items;
      if (!result.next) return;
      cursor = result.next;
    }
    throw Error("Too many pages. Reconnect to retry.");
  }
  const seen = new Set();
  for await (const course of pages({})) {
    signal.throwIfAborted();
    const key = JSON.stringify([provider, String(course.id)]);
    if (seen.has(key)) continue;
    seen.add(key);
    const i = modules.findIndex((m) => m.portalKey === key);
    let current =
      i < 0
        ? {
            portalKey: key,
            name: course.name,
            credits: null,
            marks: [],
            cards: [],
            docs: [],
          }
        : modules[i];
    const at = i < 0 ? modules.length : i;
    async function commit(module) {
      signal.throwIfAborted();
      const next = modules.slice();
      next[at] = module;
      await save(next);
      modules = next;
      current = module;
    }
    stats.courses++;
    progress(course.name);
    let scores;
    try {
      scores = await grades(course.id);
      stats.marks += scores.length;
    } catch {
      stats.gradeErrors++;
    }
    await commit({
      ...current,
      portalGrades: scores ?? current.portalGrades,
      gradesStale: !scores,
    });
    const queue = [{ course: course.id }],
      visited = new Set();
    while (queue.length) {
      signal.throwIfAborted();
      const params = queue.shift();
      const iterator = pages(params);
      for (;;) {
        let row;
        try {
          row = await iterator.next();
        } catch {
          signal.throwIfAborted();
          stats.failed++;
          break;
        }
        if (row.done) break;
        const f = row.value;
        if (f.kind) {
          const id = f.kind + ":" + f.id;
          if (!visited.has(id)) {
            visited.add(id);
            queue.push({ course: course.id, [f.kind]: f.id });
          }
          continue;
        }
        const old = current.docs.find((d) => d.portalFile === f.key);
        if (old && f.version && f.version === old.version) {
          stats.unchanged++;
          continue;
        }
        progress(course.name + " · " + f.name);
        let text;
        try {
          text = (await read(f)).map((s) => s.trim());
          if (!text.some(Boolean)) throw Error();
        } catch {
          signal.throwIfAborted();
          stats.failed++;
          continue;
        }
        if (old && JSON.stringify(old.pages) === JSON.stringify(text)) {
          stats.unchanged++;
          if (old.version !== f.version)
            await commit({
              ...current,
              docs: current.docs.map((d) =>
                d === old ? { ...d, version: f.version } : d,
              ),
            });
          continue;
        }
        const doc = {
          id: old?.id || crypto.randomUUID(),
          name: f.name,
          pages: text,
          kind: "Lecture",
          portalFile: f.key,
          version: f.version,
        };
        const cards = recall(text, f.name).map((c) => {
          const prior =
            old &&
            current.cards.find(
              (v) => v.id === doc.id && v.lesson === c.lesson && v.q === c.q,
            );
          return {
            ...prior,
            ...c,
            id: doc.id,
            ...(prior ? { tries: prior.tries, correct: prior.correct } : {}),
          };
        });
        await commit({
          ...current,
          docs: old
            ? current.docs.map((d) => (d === old ? doc : d))
            : [...current.docs, doc],
          cards: [
            ...current.cards.filter(
              (c) => c.id !== doc.id && c.lectureId !== doc.id,
            ),
            ...cards,
          ],
        });
        stats.imported++;
      }
    }
  }
  return stats;
}
