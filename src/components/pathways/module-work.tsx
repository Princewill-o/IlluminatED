"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import { Check, Send } from "lucide-react";

import { initialOrder, TaskInput } from "@/components/world/live-simulation";
import { markTask } from "@/lib/illum-world/live/marking";
import type { LiveAnswer, LiveAnswers } from "@/lib/illum-world/live/types";
import { markProject } from "@/lib/illum-world/pathways/marking";
import type { PathwayModule } from "@/lib/illum-world/pathways/types";

type Draft = { answers: LiveAnswers; passed: string[]; project: string; evidence: string };
const key = (pathway: string, module: string) => `illumworld-pathway:${pathway}:${module}`;

/** Practice with instant feedback, then the project. Drafts stay on this device until submitted. */
export function ModuleWork({ pathwayId, module, canSubmit, signInHref }: { pathwayId: string; module: PathwayModule; canSubmit: boolean; signInHref: string }) {
  const router = useRouter();
  const [d, setD] = useState<Draft>({ answers: {}, passed: [], project: "", evidence: "" });
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});
  const [state, setState] = useState<"idle" | "sending" | { error: string; signIn?: boolean } | "done">("idle");

  useEffect(() => { try { const raw = localStorage.getItem(key(pathwayId, module.id)); if (raw) setD(JSON.parse(raw) as Draft); } catch { /* no storage */ } }, [pathwayId, module.id]);
  useEffect(() => { try { localStorage.setItem(key(pathwayId, module.id), JSON.stringify(d)); } catch { /* no storage */ } }, [pathwayId, module.id, d]);

  const value = (t: PathwayModule["practice"][number]): LiveAnswer | undefined => d.answers[t.id] ?? (t.kind === "rank" ? initialOrder(t) : undefined);
  function check(t: PathwayModule["practice"][number]) {
    const v = value(t);
    const answer: LiveAnswer | undefined = t.kind === "number" && v !== undefined ? Number(String(v).replace(/[£,%\s]/g, "")) : v;
    if (answer === undefined) return;
    const ok = markTask(t, answer).ok;
    const specific = t.kind === "choice" && !ok ? t.options.find(o => o.id === answer)?.reply?.text : undefined;
    setFeedback(f => ({ ...f, [t.id]: { ok, text: ok ? t.correct.text : `${specific ?? t.retry.text}${t.kind === "number" ? ` Hint: ${t.hint}` : ""}` } }));
    setD(prev => ({ ...prev, answers: { ...prev.answers, [t.id]: answer }, passed: ok ? [...new Set([...prev.passed, t.id])] : prev.passed.filter(x => x !== t.id) }));
  }
  const allPassed = module.practice.every(t => d.passed.includes(t.id));
  const project = markProject(module, d.project);

  async function submit() {
    setState("sending");
    try {
      const res = await fetch(`/api/pathways/${pathwayId}/${module.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers: d.answers, project: d.project, evidence: d.evidence || null }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) { setState({ error: body.error ?? "Couldn’t submit. Try again.", signIn: res.status === 401 }); return; }
      setState("done"); router.refresh();
    } catch { setState({ error: "You seem to be offline. Your work is saved on this device." }); }
  }

  return <div className="space-y-14">
    <section aria-labelledby="practice-title">
      <h2 id="practice-title" className="text-3xl">Practice</h2>
      <p className="mt-1 site-soft">Check each answer. You can try as many times as you need; the feedback explains why.</p>
      <ol className="mt-5 divide-y-2 divide-[var(--site-rule)] border-y-2 border-[var(--site-rule)]">{module.practice.map((t, i) => <li key={t.id} className="py-7">
        <p className="site-soft flex items-center gap-2 text-sm">Question {i + 1}. {t.skill}{d.passed.includes(t.id) && <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400"><Check className="size-4" aria-hidden /> Done</span>}</p>
        <h3 className="mt-1 text-lg font-bold">{t.prompt}</h3>
        <div className="mt-3"><TaskInput task={t} value={value(t)} onChange={v => { setD(prev => ({ ...prev, answers: { ...prev.answers, [t.id]: v } })); setFeedback(f => { const { [t.id]: _drop, ...rest } = f; void _drop; return rest; }); }} /></div>
        <button type="button" onClick={() => check(t)} className="site-btn mt-4">Check answer</button>
        {feedback[t.id] && <p role="status" className={`sim-arrive mt-4 rounded-xl p-4 leading-relaxed ${feedback[t.id].ok ? "bg-emerald-100 dark:bg-emerald-400/20" : "bg-[#fff0bf] dark:bg-amber-400/20"}`}><span className="font-bold">{feedback[t.id].ok ? "Correct. " : "Not yet. "}</span>{feedback[t.id].text}</p>}
      </li>)}</ol>
    </section>

    <section aria-labelledby="project-title">
      <h2 id="project-title" className="text-3xl">Project: {module.project.title}</h2>
      {module.project.brief.map(p => <p key={p} className="mt-3 leading-7">{p}</p>)}
      <label className="mt-5 block font-bold" htmlFor="project">Your work</label>
      <textarea id="project" value={d.project} onChange={e => setD(prev => ({ ...prev, project: e.target.value }))} rows={12} maxLength={12000} className="mt-2 w-full rounded-2xl border-2 border-[color-mix(in_srgb,var(--site-ink)_45%,transparent)] bg-transparent p-4 leading-7" />
      <p className="mt-1 text-sm site-soft">{project.words} words. You need at least {module.project.minWords}</p>
      <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2" aria-label="Project checklist">{module.project.checks.map(c => { const met = !project.missing.some(m => m.label === c.label); return <li key={c.label} className={met ? "text-emerald-700 dark:text-emerald-300" : "site-soft"}>{met ? "✓" : "○"} {c.label}</li>; })}</ul>
      {module.project.evidenceLink && <label className="mt-4 block text-sm font-bold">{module.project.evidenceLink} <span className="font-normal site-soft">(optional, https link)</span><input type="url" value={d.evidence} onChange={e => setD(prev => ({ ...prev, evidence: e.target.value }))} placeholder="https://" className="mt-1 block min-h-11 w-full rounded-xl border-2 border-[color-mix(in_srgb,var(--site-ink)_45%,transparent)] bg-transparent px-3" /></label>}
      <details className="mt-4 text-sm"><summary className="cursor-pointer font-bold">What a reviewer looks for</summary><ul className="mt-2 list-disc pl-6">{module.project.rubric.map(r => <li key={r}>{r}</li>)}</ul></details>
    </section>

    <div className="site-object p-5 sm:p-6">
      <p className="font-bold">{allPassed && project.ok ? "Ready to submit this module." : `To submit: ${allPassed ? "" : "pass every practice question"}${!allPassed && !project.ok ? " and " : ""}${project.ok ? "" : "complete the project checklist"}.`}</p>
      <button type="button" onClick={submit} disabled={!canSubmit || !allPassed || !project.ok || state === "sending" || state === "done"} className="site-btn site-btn-primary mt-3"><Send className="size-4" aria-hidden />{state === "sending" ? "Submitting…" : state === "done" ? "Submitted" : "Submit module"}</button>
      {!canSubmit && <p className="mt-2 text-sm site-soft">Start the pathway (signed in) to submit. You can read and practise now; your work is kept on this device.</p>}
      {typeof state === "object" && <p role="alert" className="mt-2 font-bold text-red-700 dark:text-red-300">{state.error} {state.signIn && <a href={signInHref} className="underline">Sign in</a>}</p>}
      {state === "done" && <p role="status" className="mt-2 font-bold text-emerald-700 dark:text-emerald-300">Module complete. The next one opens in about 20 hours, so take time to let it sink in.</p>}
    </div>
  </div>;
}
