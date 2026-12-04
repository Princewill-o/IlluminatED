import "server-only";

import { DISTRICTS, districtContracts } from "@/lib/illum-world/districts";
import { roleContract } from "@/lib/illum-world/role-contracts";
import { getSupabase } from "@/lib/social/server";

export type CareersScope = "classes" | "school";

type RawPupil = { classId: string; username: string; completions: { role: string; at: string }[]; assignedCompleted: number; assignedStarted: number };
type RawClassesReport = { scope: "classes"; classes: { id: string; name: string; subject: string | null; learners: number; assigned: number }[]; pupils: RawPupil[] };
type RawSchoolReport = {
  scope: "school"; school: string | null; pupils: number; activePupils: number; completions: number; completionsLast30: number;
  assignmentsSet: number; assignmentsCompleted: number; roles: { role: string; learners: number }[];
  classes: { name: string; subject: string | null; learners: number; active: number; assigned: number; assignedCompleted: number }[];
};

export type CareersPupil = {
  className: string; username: string; completed: number; districts: string[];
  latest: string | null; latestAt: string | null; assignedCompleted: number; assignedOutstanding: number;
};
export type CareersReport = {
  scope: CareersScope;
  title: string;
  generatedAt: string;
  totals: { pupils: number; activePupils: number; completions: number; completionsLast30: number; assignmentsSet: number; assignmentsCompleted: number };
  districts: { name: string; colour: string; completions: number }[];
  skills: { skill: string; completions: number }[];
  classes: { name: string; subject: string | null; learners: number; active: number; assigned: number; assignedCompleted: number }[];
  pupils: CareersPupil[] | null;
  gaps: string[];
};

const ROLE_DISTRICT = new Map<string, string>();
for (const d of DISTRICTS) for (const c of districtContracts(d)) ROLE_DISTRICT.set(c.id, d.name);

const roleLabel = (role: string) => roleContract(role)?.title ?? role;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Counts completions per district and per skill from (role, weight) pairs. */
function breakdown(pairs: { role: string; weight: number }[]) {
  const districts = new Map<string, number>();
  const skills = new Map<string, number>();
  for (const { role, weight } of pairs) {
    const district = ROLE_DISTRICT.get(role);
    if (district) districts.set(district, (districts.get(district) ?? 0) + weight);
    for (const skill of roleContract(role)?.skills ?? []) skills.set(skill, (skills.get(skill) ?? 0) + weight);
  }
  return {
    districts: DISTRICTS.map(d => ({ name: d.name, colour: d.colour, completions: districts.get(d.name) ?? 0 })),
    skills: [...skills].map(([skill, completions]) => ({ skill, completions })).sort((a, b) => b.completions - a.completions || a.skill.localeCompare(b.skill)).slice(0, 12),
  };
}

function fromClasses(raw: RawClassesReport): CareersReport {
  const className = new Map(raw.classes.map(c => [c.id, c.name]));
  const assignedIn = new Map(raw.classes.map(c => [c.id, c.assigned]));
  const since = Date.now() - 30 * 86_400_000;
  // A pupil can sit in two of your classes; count their own completions once.
  const unique = new Map<string, RawPupil>();
  for (const p of raw.pupils) if (!unique.has(p.username)) unique.set(p.username, p);
  const all = [...unique.values()].flatMap(p => p.completions);
  const { districts, skills } = breakdown(all.map(c => ({ role: c.role, weight: 1 })));
  const pupils: CareersPupil[] = raw.pupils.map(p => {
    const last = p.completions.at(-1);
    return {
      className: className.get(p.classId) ?? "",
      username: p.username,
      completed: p.completions.length,
      districts: [...new Set(p.completions.map(c => ROLE_DISTRICT.get(c.role)?.replace(" District", "")).filter((d): d is string => Boolean(d)))],
      latest: last ? roleLabel(last.role) : null,
      latestAt: last?.at ?? null,
      assignedCompleted: p.assignedCompleted,
      assignedOutstanding: Math.max(0, (assignedIn.get(p.classId) ?? 0) - p.assignedCompleted),
    };
  });
  const classes = raw.classes.map(c => {
    const members = raw.pupils.filter(p => p.classId === c.id);
    return { name: c.name, subject: c.subject, learners: c.learners, active: members.filter(p => p.completions.length).length, assigned: c.assigned, assignedCompleted: members.reduce((n, p) => n + p.assignedCompleted, 0) };
  });
  const notStarted = [...unique.values()].filter(p => !p.completions.length).length;
  const outstanding = pupils.filter(p => p.assignedOutstanding > 0).length;
  const gaps = [
    notStarted ? `${plural(notStarted, "pupil")} ${notStarted === 1 ? "has" : "have"} not completed a simulation yet.` : "",
    ...classes.filter(c => c.learners && !c.assigned).map(c => `${c.name} has no simulations assigned.`),
    outstanding ? `${plural(outstanding, "pupil")} still ${outstanding === 1 ? "has" : "have"} assigned simulations to finish.` : "",
    districts.filter(d => !d.completions).length ? `No completions yet in: ${districts.filter(d => !d.completions).map(d => d.name.replace(" District", "")).join(", ")}.` : "",
  ].filter(Boolean);
  return {
    scope: "classes", title: "Your classes", generatedAt: new Date().toISOString(),
    totals: {
      pupils: unique.size, activePupils: unique.size - notStarted, completions: all.length,
      completionsLast30: all.filter(c => Date.parse(c.at) > since).length,
      assignmentsSet: raw.classes.reduce((n, c) => n + c.assigned, 0),
      assignmentsCompleted: classes.reduce((n, c) => n + c.assignedCompleted, 0),
    },
    districts, skills, classes, pupils, gaps,
  };
}

function fromSchool(raw: RawSchoolReport): CareersReport {
  const { districts, skills } = breakdown(raw.roles.map(r => ({ role: r.role, weight: r.learners })));
  const inactive = raw.pupils - raw.activePupils;
  const gaps = [
    inactive ? `${plural(inactive, "pupil")} in your school ${inactive === 1 ? "has" : "have"} not completed a simulation yet.` : "",
    ...raw.classes.filter(c => c.learners && !c.assigned).map(c => `${c.name} has no simulations assigned.`),
    districts.filter(d => !d.completions).length ? `No completions yet in: ${districts.filter(d => !d.completions).map(d => d.name.replace(" District", "")).join(", ")}.` : "",
  ].filter(Boolean);
  return {
    scope: "school", title: raw.school ?? "Your school", generatedAt: new Date().toISOString(),
    totals: { pupils: raw.pupils, activePupils: raw.activePupils, completions: raw.completions, completionsLast30: raw.completionsLast30, assignmentsSet: raw.assignmentsSet, assignmentsCompleted: raw.assignmentsCompleted },
    districts, skills, classes: raw.classes, pupils: null, gaps,
  };
}

/** Loads a careers report. Returns null when the viewer may not see that scope. */
export async function loadCareersReport(scope: CareersScope): Promise<CareersReport | null> {
  const sb = await getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.rpc("careers_report", { p_scope: scope });
  if (error) {
    if (error.message.includes("not_allowed")) return null;
    throw new Error("The careers report could not be loaded. Please try again.");
  }
  const raw = data as RawClassesReport | RawSchoolReport;
  return raw.scope === "school" ? fromSchool(raw) : fromClasses(raw);
}

/** Whether the viewer can open the whole-school view (principals of an active licence). */
export async function canSeeSchool() {
  const sb = await getSupabase();
  if (!sb) return false;
  const { data } = await sb.rpc("is_principal");
  return data === true;
}
