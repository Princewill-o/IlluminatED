"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import { Check, Send } from "lucide-react";

import { TaskInput } from "@/components/world/live-simulation";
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

  const value = (t: PathwayModule["practice"][number]): LiveAnswer | undefined => d.answers[t.id] ?? (t.kind === "rank" ? t.items.map(i => i.id) : undefined);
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

  return <div className="space-y-10">
    <section aria-labelledby="practice-title">
      <h2 id="practice-title" className="text-2xl font-black">Practice</h2>
      <p className="mt-1 text-muted-foreground">Check each answer. You can try as many times as you need; the feedback explains why.</p>
      <ol className="mt-5 space-y-5">{module.practice.map((t, i) => <li key={t.id} className="rounded-2xl border-2 border-[#1d1a4a]/15 p-5 dark:border-white/15">
        <p className="text-xs font-black uppercase tracking-widest text-[#5141b5] dark:text-violet-300">Question {i + 1} · {t.skill}{d.passed.includes(t.id) && " · ✓ done"}</p>
        <h3 className="mt-1 text-lg font-bold">{t.prompt}</h3>
        <div className="mt-3"><TaskInput task={t} value={value(t)} onChange={v => { setD(prev => ({ ...prev, answers: { ...prev.answers, [t.id]: v } })); setFeedback(f => { const { [t.id]: _drop, ...rest } = f; void _drop; return rest; }); }} /></div>
        <button type="button" onClick={() => check(t)} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-[#1d1a4a] px-4 font-bold dark:border-violet-300"><Check className="size-4" aria-hidden /> Check</button>
        {feedback[t.id] && <p role="status" className={`mt-3 rounded-xl p-3 text-sm ${feedback[t.id].ok ? "bg-emerald-50 dark:bg-emerald-400/10" : "bg-amber-50 dark:bg-amber-400/10"}`}><span className="font-bold">{feedback[t.id].ok ? "Correct. " : "Not yet. "}</span>{feedback[t.id].text}</p>}
      </li>)}</ol>
    </section>

    <section aria-labelledby="project-title">
      <h2 id="project-title" className="text-2xl font-black">Project: {module.project.title}</h2>
      {module.project.brief.map(p => <p key={p} className="mt-3 leading-7">{p}</p>)}
      <label className="mt-5 block font-bold" htmlFor="project">Your work</label>
      <textarea id="project" value={d.project} onChange={e => setD(prev => ({ ...prev, project: e.target.value }))} rows={12} maxLength={12000} className="mt-2 w-full rounded-2xl border-2 border-[#1d1a4a]/30 bg-transparent p-4 leading-7" />
      <p className="mt-1 text-sm text-muted-foreground">{project.words} words · at least {module.project.minWords}</p>
      <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2" aria-label="Project checklist">{module.project.checks.map(c => { const met = !project.missing.some(m => m.label === c.label); return <li key={c.label} className={met ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground"}>{met ? "✓" : "○"} {c.label}</li>; })}</ul>
      {module.project.evidenceLink && <label className="mt-4 block text-sm font-bold">{module.project.evidenceLink} <span className="font-normal text-muted-foreground">(optional, https link)</span><input type="url" value={d.evidence} onChange={e => setD(prev => ({ ...prev, evidence: e.target.value }))} placeholder="https://" className="mt-1 block min-h-11 w-full rounded-xl border-2 border-[#1d1a4a]/30 bg-transparent px-3" /></label>}
      <details className="mt-4 text-sm"><summary className="cursor-pointer font-bold">What a reviewer looks for</summary><ul className="mt-2 list-disc pl-6">{module.project.rubric.map(r => <li key={r}>{r}</li>)}</ul></details>
    </section>

    <div className="rounded-2xl border-2 border-[#1d1a4a] p-5 dark:border-violet-300">
      <p className="font-bold">{allPassed && project.ok ? "Ready to submit this module." : `To submit: ${allPassed ? "" : "pass every practice question"}${!allPassed && !project.ok ? " and " : ""}${project.ok ? "" : "complete the project checklist"}.`}</p>
      <button type="button" onClick={submit} disabled={!canSubmit || !allPassed || !project.ok || state === "sending" || state === "done"} className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#5141b5] px-5 font-bold text-white disabled:opacity-50"><Send className="size-4" aria-hidden />{state === "sending" ? "Submitting…" : state === "done" ? "Submitted" : "Submit module"}</button>
      {!canSubmit && <p className="mt-2 text-sm text-muted-foreground">Start the pathway (signed in) to submit. You can read and practise now; your work is kept on this device.</p>}
      {typeof state === "object" && <p role="alert" className="mt-2 font-bold text-red-700 dark:text-red-300">{state.error} {state.signIn && <a href={signInHref} className="underline">Sign in</a>}</p>}
      {state === "done" && <p role="status" className="mt-2 font-bold text-emerald-700 dark:text-emerald-300">Module complete. The next one opens in about 20 hours, so take time to let it sink in.</p>}
    </div>
  </div>;
}
