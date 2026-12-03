import { StudentLogins } from "./student-logins";

import { getSupabase } from "@/lib/social/server";
import { isoWeek } from "@/lib/tasks/rng";

type Row = { user_id: string; username: string | null; product: string | null; year: number | null; xp: number | null; done: number | null; total: number | null; completed_at: string | null };
const COLS = [["maths", "IllumMaths"], ["science", "IllumScience"], ["english", "IllumEnglish"], ["reader", "Reading"]] as const;

/** Teacher view of this week's IllumMaths / IllumScience / IllumEnglish homework, school join code and student logins. */
export async function WeeklyHomeworkPanel() {
  const sb = await getSupabase();
  if (!sb) return null;
  const week = isoWeek();
  const [{ data: code }, { data: rows, error }] = await Promise.all([sb.rpc("school_join_code"), sb.rpc("school_task_report", { p_week: week })]);
  const students = new Map<string, { name: string; cells: Record<string, Row> }>();
  for (const r of (rows ?? []) as Row[]) {
    const s = students.get(r.user_id) ?? { name: r.username ?? "New student", cells: {} };
    if (r.product) s.cells[r.product] = r;
    students.set(r.user_id, s);
  }
  const list = [...students.values()];
  const complete = (p: string) => list.filter((s) => s.cells[p]?.completed_at).length;
  return (
    <section className="mt-10" aria-labelledby="weekly-homework">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="weekly-homework" className="text-2xl font-bold">Weekly homework · {week}</h2>
          <p className="mt-1 text-muted-foreground">Personalised tasks are set automatically every Monday. Compulsory completion and XP for each student.</p>
        </div>
        {typeof code === "string" && (
          <div className="rounded-2xl border bg-card px-5 py-3">
            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">School join code</p>
            <p className="font-mono text-2xl font-bold tracking-[0.2em]">{code}</p>
          </div>
        )}
      </div>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="overflow-x-auto rounded-2xl border bg-card">
          {error ? (
            <p className="p-5 text-sm text-muted-foreground">Weekly homework reports will appear here once they are switched on for your school.</p>
          ) : (
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="p-3">Student</th>
                  {COLS.map(([id, label]) => <th key={id} className="p-3">{label}<span className="block text-xs font-normal text-muted-foreground">{list.length ? `${complete(id)}/${list.length} complete` : ""}</span></th>)}
                </tr>
              </thead>
              <tbody>
                {list.map((s, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="p-3 font-semibold">{s.name}</td>
                    {COLS.map(([id]) => {
                      const c = s.cells[id];
                      if (!c) return <td key={id} className="p-3 text-muted-foreground">Not started</td>;
                      const pct = c.total ? Math.round(((c.done ?? 0) / c.total) * 100) : 0;
                      return (
                        <td key={id} className="p-3">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${c.completed_at ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>{id === "reader" ? `${c.xp ?? 0} pts` : c.completed_at ? "Complete" : `${pct}%`}</span>
                          {id !== "reader" && <span className="ml-2 text-xs text-muted-foreground">{c.xp ?? 0} XP · Y{c.year}</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {!list.length && <tr><td colSpan={5} className="p-5 text-muted-foreground">No students yet. Create logins or share your school join code.</td></tr>}
              </tbody>
            </table>
          )}
        </div>
        <StudentLogins />
      </div>
    </section>
  );
}
