import type { Metadata, Viewport } from "next";


import { loadSubjectQuests } from "@/app/games/study/quest-actions";
import { WorldApp } from "@/components/game/world/world-app";
import { affiliationFor } from "@/game/core/affiliation";
import { awardsFor } from "@/game/core/awards";
import type { OwnBike } from "@/game/core/bikes";
import { uniformFor, workplaceById } from "@/game/core/careers";
import { homeById } from "@/game/core/homes";
import { requireAccount } from "@/lib/account/server";
import { COURSES } from "@/lib/data/courses";
import { QUESTION_BANK } from "@/lib/data/topics";
import { listOrgs, myMembership, staffFor } from "@/lib/employers/server";
import { loadCareer, loadHome } from "@/lib/game/careers-server";
import { loadPlayer } from "@/lib/game/server";
import { loadStudy } from "@/lib/game/study-server";
import { worldPass } from "@/lib/game/world-pass";
import { roleContract, roleContractHref } from "@/lib/illum-world/role-contracts";
import { loadMyHomework } from "@/lib/school/server";
import { getSupabase } from "@/lib/social/server";

export const metadata: Metadata = { title: "Worlds" };
// The city is a game screen: two thumbs on the controls must never zoom the page.
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false, viewportFit: "cover" };
const OWNER_DEVELOPER_ID = "f418310b-07f5-4865-aa4c-38cf126a3ef1";

export default async function WorldPage({ searchParams }: { searchParams: Promise<{ map?: string; server?: string; build?: string; x?: string; y?: string; activity?: string; contract?: string }> }) {
  const { map, server, build, x, y, activity, contract } = await searchParams;
  const selectedContract = typeof contract === "string" ? roleContract(contract) : null;
  const initialContract = selectedContract?.id;
  const next = selectedContract ? roleContractHref(selectedContract) : "/games/world";
  const account = await requireAccount(next);
  const organisations = listOrgs();
  const staffRequest = organisations.then(orgs => staffFor(orgs.map(org => org.id)));
  const carsRequest = (async () => {
    const sb = await getSupabase();
    if (!sb) return [] as string[];
    const [result, more] = await Promise.all([sb.from("player_cars").select("car").eq("user_id", account.id), sb.from("player_cars_more").select("car").eq("user_id", account.id)]);
    return [...(result.data ?? []), ...(more.data ?? [])].map((row) => (row as { car: string }).car);
  })();
  const bikeRequest = (async () => {
    const sb = await getSupabase();
    if (!sb) return null;
    const { data } = await sb.from("player_bikes").select("frame, colour").eq("user_id", account.id).maybeSingle();
    return (data as OwnBike | null) ?? null;
  })();
  const [player, orgs, membership, career, home, homework, learning, staff, cars, studyQuests] = await Promise.all([loadPlayer(account.id), organisations, myMembership(account.id), loadCareer(account.id), loadHome(account.id), loadMyHomework(account.id), loadStudy(account.id), staffRequest, carsRequest, loadSubjectQuests()]);
  const ownBike = await bikeRequest;
  const chosenStudyQuest = studyQuests.ok ? studyQuests.board.quests.find(quest => quest.active) : undefined;
  const preferred = new Set(account.details.subjects.map((subject) => subject.courseId));
  const studyCourses = COURSES.filter((course) => QUESTION_BANK.filter((question) => question.courseId === course.id).length >= 5)
    .sort((a, b) => Number(preferred.has(b.id)) - Number(preferred.has(a.id)) || a.title.localeCompare(b.title))
    .map(({ id, title, level }) => ({ id, title, level }));
  const awards = awardsFor({
    studySessions: learning.sessions, studyCorrect: learning.correct, studiedCourses: learning.courses.length,
    careerShifts: career.history.reduce((sum, record) => sum + record.shifts, 0),
    careerCorrect: career.history.reduce((sum, record) => sum + record.correct, 0),
    careerTotal: career.history.reduce((sum, record) => sum + record.total, 0),
    careerWorkplaces: new Set(career.history.filter((record) => record.shifts > 0).map((record) => record.workplace)).size,
  });
  const a = career.active;
  const job = a ? { workplace: a.workplace, role: a.role, rank: a.rank, shifts: a.shifts, rankShifts: a.rankShifts, rankCorrect: a.rankCorrect, rankTotal: a.rankTotal } : null;
  const bySlug = Object.fromEntries(orgs.map((o) => [o.slug, (staff[o.id] ?? []).map(({ userId, username, title }) => ({ userId, username, title }))]));

  // The logo on your back: the company where you've climbed highest (then best score).
  const achievementBadge =
    Object.entries(player.companies)
      .filter(([, c]) => c.shifts > 0)
      .sort(([, a], [, b]) => b.bestRank - a.bestRank || b.bestScore - a.bestScore)[0]?.[0] ?? null;
  const org = membership?.org.name ?? null;
  const occupation = a ? { workplace: a.workplace, role: a.role } : null;
  const subject = COURSES.find(c => c.id === account.details.subjects[0]?.courseId)?.subject ?? null;
  const affiliation = affiliationFor(occupation, subject, membership ? { name: membership.org.name, slug: membership.org.slug } : null);
  const badge = affiliation?.kind === "work" ? affiliation.logo : achievementBadge;
  const { pass, publicKey } = worldPass({ id: account.id, username: account.profile.username, org, badge, occupation, affiliation });

  const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { weekday: "short", timeZone: "Europe/London" });
  const quests = [
    { id: "role-contracts", title: "Choose a short in-game role contract", tag: "Training", href: "/games/world?map=workplace-macrosoft&contract=data-analyst" },
    { id: "study-room", title: chosenStudyQuest ? `Your quest: ${chosenStudyQuest.title}` : "Choose a study quest from your subjects", tag: "Study", href: "/games/study" },
    ...homework
      .filter((h) => !h.mine || new Date(h.dueAt) > new Date())
      .slice(0, 3)
      .map((h) => ({ id: h.id, title: `${h.className}: ${h.title}`, tag: "Homework", due: h.mine ? "Done" : `Due ${day(h.dueAt)}`, href: `/homework/${h.id}`, done: Boolean(h.mine) })),
    a
      ? { id: "shift", title: `Work a shift at ${workplaceById(a.workplace)?.name ?? "work"}`, tag: "Job", href: "/games/careers" }
      : { id: "job", title: "Get a job at the job centre", tag: "Job", href: "/games/careers" },
    { id: "bus", title: "Revise on the bus (walk to a bus stop)", tag: "Daily" },
    { id: "arcade", title: "Beat your best in the Arcade", tag: "Daily", href: "/games/arcade" },
  ];

  return (
    <WorldApp
      wantedResetToken={account.id === OWNER_DEVELOPER_ID ? "developer-20261017" : undefined}
      developerTeleport={account.id === OWNER_DEVELOPER_ID}
      me={{ id: account.id, username: account.profile.username, avatar: uniformFor(job, player.avatar), org, badge, pass, publicKey, affiliation }}
      offices={orgs.map(({ slug, name, sector, accent }) => ({ slug, name, sector, accent }))}
      staff={bySlug}
      initialMap={selectedContract ? `workplace-${selectedContract.workplaceId}` : map ?? "city"}
      initialBuild={build === "1"}
      initialContract={initialContract}
      initialActivity={activity === "racing" || activity === "championship" || activity === "what-if" || activity === "events" || activity === "study" ? activity : undefined}
      initialServer={server || null}
      initialArrival={Number.isFinite(Number(x)) && Number.isFinite(Number(y)) && x !== undefined && y !== undefined ? { x: Number(x), y: Number(y) } : undefined}
      job={job}
      clout={player.clout}
      quests={quests}
      cars={cars}
      ownBike={ownBike}
      homeworkDone={homework.filter((h) => h.mine).length}
      studyCourses={studyCourses}
      awards={awards}
      xp={player.xp}
      homework={homework.filter((h) => !h.mine).flatMap((h) => h.questions.map((q) => q.key))}
      home={{ ...home, style: homeById(home.current)?.style ?? 0 }}
    />
  );
}
