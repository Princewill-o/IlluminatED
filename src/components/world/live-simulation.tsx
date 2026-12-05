"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { ArrowDown, ArrowUp, Award, Check, Clock3, Download, MessageSquare, RotateCcw } from "lucide-react";

import { markTask, scenarioMinutes, wordCount, type TaskResult } from "@/lib/illum-world/live/marking";
import type { Artefact, LiveAnswer, LiveAnswers, LiveScenario, Reply, Task } from "@/lib/illum-world/live/types";

type FeedItem = { by: string; text: string; tone?: "good" | "retry"; you?: boolean };
type Progress = { stage: number; task: number; answers: LiveAnswers; attempts: Record<string, number>; feed: FeedItem[]; activeMs: number; done: boolean };

const frame = "rounded-2xl border-2 border-[#1d1a4a] bg-white dark:border-violet-300/70 dark:bg-[#1c1840]";
const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-[#1d1a4a] px-4 font-bold transition disabled:opacity-50";

function storageKey(s: LiveScenario) { return `illumworld-live:${s.role}:v${s.version}`; }
function load(s: LiveScenario): Progress | null {
  try { const raw = window.localStorage.getItem(storageKey(s)); return raw ? (JSON.parse(raw) as Progress) : null; } catch { return null; }
}
function save(s: LiveScenario, p: Progress) { try { window.localStorage.setItem(storageKey(s), JSON.stringify(p)); } catch { /* storage unavailable: progress lasts this visit */ } }
function clear(s: LiveScenario) { try { window.localStorage.removeItem(storageKey(s)); } catch { /* ignore */ } }

const fresh = (s: LiveScenario): Progress => ({ stage: 0, task: 0, answers: {}, attempts: {}, feed: s.stages[0].messages.map(m => ({ by: m.from, text: m.text })), activeMs: 0, done: false });
const mins = (ms: number) => Math.max(0, Math.round(ms / 60000));

/** Starting order for a ranking task: never the answer, so the task can’t be passed without thinking. */
function initialOrder(task: Extract<Task, { kind: "rank" }>) {
  let order = task.items.map(i => i.id);
  for (let turn = 0; turn < order.length && order.join("|") === task.answer.join("|"); turn++) order = [...order.slice(1), order[0]];
  return order;
}

function Avatar({ person }: { person?: { name: string; colour: string } }) {
  const initials = person ? person.name.split(" ").map(w => w[0]).slice(0, 2).join("") : "You";
  return <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full text-xs font-black text-white" style={{ backgroundColor: person?.colour ?? "#1d1a4a" }}>{initials}</span>;
}

function ArtefactView({ artefact, selectable, selected, onToggle }: { artefact: Artefact; selectable: boolean; selected: string[]; onToggle: (id: string) => void }) {
  const pick = (id: string) => selectable && onToggle(id);
  const on = (id: string) => selected.includes(id);
  if (artefact.kind === "table")
    return <div className="overflow-x-auto"><table className="w-full text-left text-sm">
      <caption className="sr-only">{artefact.title}</caption>
      <thead><tr className="border-b-2 border-[#1d1a4a]/20">{selectable && <th className="w-10 p-2"><span className="sr-only">Select</span></th>}{artefact.columns.map((c, i) => <th key={`${c}-${i}`} scope="col" className="p-2 text-xs font-black uppercase">{c}</th>)}</tr></thead>
      <tbody>{artefact.rows.map(r => <tr key={r.id} onClick={() => pick(r.id)} className={`border-b border-[#1d1a4a]/10 ${selectable ? "cursor-pointer hover:bg-violet-50 dark:hover:bg-white/5" : ""} ${on(r.id) ? "bg-amber-100 dark:bg-amber-400/20" : ""}`}>
        {selectable && <td className="p-2"><input type="checkbox" checked={on(r.id)} onChange={() => pick(r.id)} onClick={e => e.stopPropagation()} aria-label={`Select ${r.cells[0]}`} className="size-5" /></td>}
        {r.cells.map((c, i) => <td key={i} className={`p-2 ${c === "" ? "italic text-red-700 dark:text-red-300" : ""}`}>{c === "" ? "(blank)" : c}</td>)}
      </tr>)}</tbody>
    </table>{artefact.note && <p className="mt-2 text-xs opacity-75">{artefact.note}</p>}</div>;
  if (artefact.kind === "code" || artefact.kind === "document") {
    const mono = artefact.kind === "code";
    return <ol className={`overflow-x-auto rounded-xl ${mono ? "bg-[#14122e] text-[#e9e6ff]" : "bg-slate-50 dark:bg-white/5"} p-2 text-sm`}>
      {artefact.lines.map((line, i) => { const id = String(i + 1); return <li key={id}>
        {selectable ? <button type="button" onClick={() => pick(id)} aria-pressed={on(id)} className={`flex w-full gap-3 rounded-lg px-2 py-1 text-left ${on(id) ? "bg-amber-300/40 ring-2 ring-amber-400" : "hover:bg-white/10"}`}>
          <span className="w-6 shrink-0 text-right opacity-50">{id}</span><span className={`${mono ? "font-mono" : ""} whitespace-pre-wrap break-all`}>{line || " "}</span></button>
        : <div className="flex gap-3 px-2 py-1"><span className="w-6 shrink-0 text-right opacity-50">{id}</span><span className={`${mono ? "font-mono" : ""} whitespace-pre-wrap break-all`}>{line || " "}</span></div>}
      </li>; })}
    </ol>;
  }
  return null;
}

export function TaskInput({ task, value, onChange }: { task: Task; value: LiveAnswer | undefined; onChange: (v: LiveAnswer) => void }) {
  if (task.kind === "choice")
    return <fieldset className="space-y-2"><legend className="sr-only">{task.prompt}</legend>{task.options.map(o => <label key={o.id} className={`flex cursor-pointer gap-3 rounded-xl border-2 p-3 ${value === o.id ? "border-[#5141b5] bg-violet-50 dark:bg-white/10" : "border-[#1d1a4a]/20"}`}>
      <input type="radio" name={task.id} checked={value === o.id} onChange={() => onChange(o.id)} className="mt-1 size-4" /><span>{o.label}</span></label>)}</fieldset>;
  if (task.kind === "select" && "items" in task.source) {
    const picked = Array.isArray(value) ? value as string[] : [];
    return <fieldset className="space-y-2"><legend className="sr-only">{task.prompt}</legend>{task.source.items.map(i => <label key={i.id} className={`flex cursor-pointer gap-3 rounded-xl border-2 p-3 ${picked.includes(i.id) ? "border-[#5141b5] bg-violet-50 dark:bg-white/10" : "border-[#1d1a4a]/20"}`}>
      <input type="checkbox" checked={picked.includes(i.id)} onChange={() => onChange(picked.includes(i.id) ? picked.filter(x => x !== i.id) : [...picked, i.id])} className="mt-1 size-4" /><span>{i.label}</span></label>)}</fieldset>;
  }
  if (task.kind === "select") {
    const picked = Array.isArray(value) ? value as string[] : [];
    return <p className="rounded-xl bg-amber-50 p-3 text-sm dark:bg-amber-400/10">Select in the work panel. {picked.length ? `Selected: ${picked.map(p => (/^\d+$/.test(p) ? `line ${p}` : p.toUpperCase())).join(", ")}` : "Nothing selected yet."}</p>;
  }
  if (task.kind === "rank") {
    const order = Array.isArray(value) && value.length === task.items.length ? value as string[] : initialOrder(task);
    const move = (i: number, d: number) => { const next = [...order]; [next[i], next[i + d]] = [next[i + d], next[i]]; onChange(next); };
    return <ol className="space-y-2">{order.map((id, i) => { const item = task.items.find(x => x.id === id)!; return <li key={id} className="flex items-center gap-3 rounded-xl border-2 border-[#1d1a4a]/20 p-3">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#1d1a4a] text-sm font-black text-white">{i + 1}</span>
      <span className="flex-1"><span className="block font-bold">{item.label}</span>{item.detail && <span className="block text-sm opacity-75">{item.detail}</span>}</span>
      <span className="flex flex-col gap-1"><button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="grid size-9 place-items-center rounded-lg border disabled:opacity-30" aria-label={`Move ${item.label} up`}><ArrowUp className="size-4" /></button>
      <button type="button" disabled={i === order.length - 1} onClick={() => move(i, 1)} className="grid size-9 place-items-center rounded-lg border disabled:opacity-30" aria-label={`Move ${item.label} down`}><ArrowDown className="size-4" /></button></span>
    </li>; })}</ol>;
  }
  if (task.kind === "number")
    return <label className="flex items-center gap-2 font-bold">{task.unit && <span>{task.unit}</span>}<input inputMode="decimal" value={value === undefined ? "" : String(value)} onChange={e => onChange(e.target.value as unknown as number)} className="min-h-11 w-40 rounded-xl border-2 border-[#1d1a4a]/40 bg-transparent px-3" aria-label={task.prompt} /></label>;
  const text = typeof value === "string" ? value : "";
  return <div><textarea value={text} onChange={e => onChange(e.target.value)} rows={8} maxLength={4000} aria-label={task.prompt} className="w-full rounded-xl border-2 border-[#1d1a4a]/40 bg-transparent p-3 leading-7" />
    <p className="mt-1 text-xs opacity-75">{wordCount(text)} words · at least {task.minWords}</p></div>;
}

export function LiveSimulation({ scenario, workplace, title, signInHref, logo }: { scenario: LiveScenario; workplace: string; title: string; signInHref: string; logo?: React.ReactNode }) {
  const [p, setP] = useState<Progress>(() => fresh(scenario));
  const [draft, setDraft] = useState<LiveAnswer | undefined>(undefined);
  const [result, setResult] = useState<TaskResult | null>(null);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved" | { error: string; signIn?: boolean }>("idle");
  const feedEnd = useRef<HTMLDivElement>(null);
  const people = useMemo(() => new Map(scenario.people.map(x => [x.id, x])), [scenario]);
  const total = scenarioMinutes(scenario);

  useEffect(() => { const saved = load(scenario); if (saved) setP(saved); }, [scenario]);
  useEffect(() => { save(scenario, p); }, [scenario, p]);
  useEffect(() => { feedEnd.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [p.feed.length]);
  useEffect(() => {
    if (p.done) return;
    const id = window.setInterval(() => { if (document.visibilityState === "visible") setP(prev => ({ ...prev, activeMs: prev.activeMs + 15000 })); }, 15000);
    return () => window.clearInterval(id);
  }, [p.done]);

  const stage = scenario.stages[Math.min(p.stage, scenario.stages.length - 1)];
  const task = stage.tasks[p.task];
  const remaining = scenario.stages.slice(p.stage).reduce((n, s) => n + s.minutes, 0);
  const selectArtefact = task?.kind === "select" && "artefact" in task.source ? task.source.artefact : null;
  const [tab, setTab] = useState<string | null>(null);
  const activeTab = selectArtefact ?? (stage.artefacts.some(a => a.id === tab) ? tab : stage.artefacts[0]?.id ?? null);

  const reply = (r: Reply, tone: FeedItem["tone"]): FeedItem => ({ by: r.by, text: r.text, tone });
  const youSaid = (t: Task, v: LiveAnswer): FeedItem | null => {
    if (t.kind === "choice") return { by: "you", you: true, text: t.options.find(o => o.id === v)?.label ?? "" };
    if (t.kind === "written") return { by: "you", you: true, text: String(v) };
    return null;
  };

  function submit() {
    if (!task) return;
    const current = draft ?? (task.kind === "rank" ? initialOrder(task) : undefined);
    if (current === undefined) return;
    const value: LiveAnswer = task.kind === "number" ? Number(String(current).replace(/[£,\s]/g, "")) : current;
    const r = markTask(task, value);
    setResult(r);
    const said = youSaid(task, value);
    if (!r.ok) {
      const specific = task.kind === "choice" ? task.options.find(o => o.id === value)?.reply : undefined;
      setP(prev => ({ ...prev, attempts: { ...prev.attempts, [task.id]: (prev.attempts[task.id] ?? 0) + 1 }, feed: [...prev.feed, ...(said ? [said] : []), reply(specific ?? task.retry, "retry")] }));
      return;
    }
    setDraft(undefined); setResult(null);
    setP(prev => {
      const answers = { ...prev.answers, [task.id]: value };
      const attempts = { ...prev.attempts, [task.id]: (prev.attempts[task.id] ?? 0) + 1 };
      const feed = [...prev.feed, ...(said ? [said] : []), reply(task.correct, "good")];
      if (prev.task + 1 < stage.tasks.length) return { ...prev, answers, attempts, feed, task: prev.task + 1 };
      if (prev.stage + 1 < scenario.stages.length) {
        const next = scenario.stages[prev.stage + 1];
        return { ...prev, answers, attempts, task: 0, stage: prev.stage + 1, feed: [...feed, { by: "clock", text: `${next.clock} · ${next.title}` }, ...next.messages.map(m => ({ by: m.from, text: m.text }))] };
      }
      return { ...prev, answers, attempts, feed, done: true };
    });
    setTab(null);
  }

  async function saveCertificate() {
    setSaving("saving");
    try {
      const res = await fetch(`/api/world/contracts/${scenario.role}/live`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers: p.answers }) });
      if (!res.ok) { const body = await res.json().catch(() => ({})); setSaving({ error: body.error ?? "Saving failed. Try again.", signIn: res.status === 401 }); return; }
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a"); a.href = url; a.download = `IllumWorld-${scenario.role}-live-completion.pdf`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setSaving("saved");
    } catch { setSaving({ error: "You seem to be offline. Your progress is saved on this device; try again." }); }
  }

  function restart() { if (!window.confirm("Start the simulation again from the beginning? Your answers on this device will be cleared.")) return; clear(scenario); setP(fresh(scenario)); setDraft(undefined); setResult(null); setSaving("idle"); }

  const header = <header className={`${frame} flex flex-wrap items-center justify-between gap-4 p-4`}>
    <div className="flex items-center gap-3">{logo}<div><p className="text-xs font-black uppercase tracking-widest text-[#5141b5] dark:text-violet-300">{workplace} · {scenario.setting.split("·")[0].trim()}</p><h1 className="text-2xl font-black">{title}: live simulation</h1></div></div>
    <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
      <div><dt className="opacity-70">Workday time</dt><dd className="font-black tabular-nums">{p.done ? "17:00" : stage.clock}</dd></div>
      <div><dt className="opacity-70">Stage</dt><dd className="font-black">{p.done ? scenario.stages.length : p.stage + 1} of {scenario.stages.length}</dd></div>
      <div><dt className="opacity-70">Time to certificate</dt><dd className="font-black">{p.done ? "Ready" : `about ${remaining} of ${total} min left`}</dd></div>
      <div><dt className="opacity-70">Your time so far</dt><dd className="font-black tabular-nums">{mins(p.activeMs)} min</dd></div>
    </dl>
  </header>;

  const stepper = <ol className="mt-3 flex gap-1" aria-label="Stages">{scenario.stages.map((s, i) => <li key={s.id} className="flex-1"><span className={`block h-2 rounded-full ${p.done || i < p.stage ? "bg-emerald-500" : i === p.stage ? "bg-[#5141b5]" : "bg-[#1d1a4a]/15 dark:bg-white/15"}`} /><span className="sr-only">{s.title}: {p.done || i < p.stage ? "done" : i === p.stage ? "current" : "to do"}</span></li>)}</ol>;

  if (p.done) {
    const tasks = scenario.stages.flatMap(s => s.tasks);
    const skills = [...new Set(tasks.map(t => t.skill))].map(skill => {
      const ts = tasks.filter(t => t.skill === skill);
      const firstTime = ts.filter(t => (p.attempts[t.id] ?? 1) === 1).length;
      return { skill, firstTime, total: ts.length, retried: ts.filter(t => (p.attempts[t.id] ?? 1) > 1) };
    });
    return <div>{header}{stepper}
      <section className={`${frame} mt-6 p-6`} aria-labelledby="debrief-title">
        <Award className="size-10 text-amber-500" aria-hidden />
        <h2 id="debrief-title" className="mt-3 text-3xl font-black">Day complete</h2>
        <p className="mt-3 max-w-3xl text-lg">{scenario.debrief}</p>
        <p className="mt-3 text-sm opacity-80">You spent about {Math.max(1, mins(p.activeMs))} {Math.max(1, mins(p.activeMs)) === 1 ? "minute" : "minutes"}. The estimate is {total} minutes.</p>
        <h3 className="mt-6 text-xl font-black">Your feedback</h3>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">{skills.map(s => <li key={s.skill} className="rounded-xl border-2 border-[#1d1a4a]/15 p-4">
          <p className="font-black">{s.skill}</p>
          <p className="text-sm">{s.firstTime} of {s.total} right first time</p>
          <p className="mt-1 text-sm opacity-80">{s.retried.length ? `Practise this next: ${s.retried.map(t => t.retry.text).join(" ")}` : "Strong: you got this right first time."}</p>
        </li>)}</ul>
        {tasks.filter(t => t.kind === "written").map(t => t.kind === "written" && <details key={t.id} className="mt-5 rounded-xl bg-slate-50 p-4 dark:bg-white/5"><summary className="cursor-pointer font-bold">Compare with an example answer</summary><p className="mt-3 leading-7">{t.model}</p></details>)}
        <h3 className="mt-6 text-xl font-black">The real job</h3>
        <p className="mt-2 max-w-3xl">{scenario.realJob}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={saveCertificate} disabled={saving === "saving"} className={`${btn} bg-[#5141b5] text-white`}><Download className="size-4" aria-hidden />{saving === "saving" ? "Saving…" : saving === "saved" ? "Download certificate again" : "Save and download certificate"}</button>
          <button type="button" onClick={restart} className={`${btn}`}><RotateCcw className="size-4" aria-hidden /> Start again</button>
        </div>
        {saving === "saved" && <p role="status" className="mt-3 font-bold text-emerald-700 dark:text-emerald-300">Saved to your account. Find it any time in My Work, with a verification link you can share.</p>}
        {typeof saving === "object" && <p role="alert" className="mt-3 font-bold text-red-700 dark:text-red-300">{saving.error} {saving.signIn && <a href={signInHref} className="underline">Sign in</a>}</p>}
        <p className="mt-4 text-xs opacity-75">Simulations are educational and use fictional people and data. A certificate records the activity you completed; it is not employment or a regulated qualification.</p>
      </section>
    </div>;
  }

  return <div>{header}{stepper}
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
      <section className={`${frame} flex max-h-[44rem] flex-col`} aria-labelledby="feed-title">
        <h2 id="feed-title" className="flex items-center gap-2 border-b-2 border-[#1d1a4a]/10 p-4 font-black"><MessageSquare className="size-5" aria-hidden /> Messages</h2>
        <ol className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">{p.feed.map((f, i) => f.by === "clock"
          ? <li key={i} className="flex items-center gap-2 py-2 text-xs font-black uppercase tracking-widest opacity-70"><Clock3 className="size-4" aria-hidden />{f.text}</li>
          : <li key={i} className={`flex gap-3 ${f.you ? "flex-row-reverse" : ""}`}>
            {!f.you && <Avatar person={people.get(f.by)} />}
            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm leading-6 ${f.you ? "bg-[#5141b5] text-white" : f.tone === "good" ? "bg-emerald-50 dark:bg-emerald-400/10" : f.tone === "retry" ? "bg-amber-50 dark:bg-amber-400/10" : "bg-slate-100 dark:bg-white/10"}`}>
              {!f.you && <p className="text-xs font-black">{people.get(f.by)?.name} <span className="font-normal opacity-70">· {people.get(f.by)?.role}</span></p>}
              <p className="whitespace-pre-wrap">{f.text}</p>
            </div>
          </li>)}<div ref={feedEnd} /></ol>
      </section>

      <div className="space-y-6">
        <section className={`${frame} p-4`} aria-labelledby="stage-title">
          <p className="text-xs font-black uppercase tracking-widest opacity-70">{stage.clock} · about {stage.minutes} min</p>
          <h2 id="stage-title" className="text-xl font-black">{stage.title}</h2>
          <p className="mt-2 rounded-xl bg-violet-50 p-3 text-sm dark:bg-white/5"><span className="font-bold">In the real job: </span>{stage.realWorld}</p>
          {stage.artefacts.length > 0 && <div className="mt-4">
            <div role="tablist" aria-label="Work material" className="flex flex-wrap gap-2">{stage.artefacts.map(a => <button key={a.id} role="tab" type="button" aria-selected={activeTab === a.id} onClick={() => setTab(a.id)} className={`rounded-full border-2 px-3 py-1 text-sm font-bold ${activeTab === a.id ? "border-[#1d1a4a] bg-[#1d1a4a] text-white dark:border-violet-300 dark:bg-violet-300 dark:text-[#1d1a4a]" : "border-[#1d1a4a]/20"}`}>{a.title}</button>)}</div>
            <div className="mt-3" role="tabpanel">{stage.artefacts.filter(a => a.id === activeTab).map(a => <ArtefactView key={a.id} artefact={a} selectable={selectArtefact === a.id} selected={Array.isArray(draft) ? draft as string[] : []} onToggle={id => { const cur = Array.isArray(draft) ? draft as string[] : []; setDraft(cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]); setResult(null); }} />)}</div>
          </div>}
        </section>

        {task && <section className={`${frame} p-4`} aria-labelledby="task-title">
          <p className="text-xs font-black uppercase tracking-widest text-[#5141b5] dark:text-violet-300">Task {p.task + 1} of {stage.tasks.length} · {task.skill}</p>
          <h3 id="task-title" className="mt-1 text-lg font-black">{task.prompt}</h3>
          <div className="mt-4"><TaskInput key={task.id} task={task} value={draft} onChange={v => { setDraft(v); setResult(null); }} /></div>
          {result && !result.ok && <div role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm dark:bg-amber-400/10">
            <p className="font-bold">Not quite. Check the reply in Messages and try again.</p>
            {task.kind === "number" && (p.attempts[task.id] ?? 0) >= 1 && <p className="mt-1">Hint: {task.hint}</p>}
            {result.missing && result.missing.length > 0 && <ul className="mt-2 space-y-1">{result.missing.map(m => <li key={m.label}>• <span className="font-semibold">{m.label}:</span> {m.hint}</li>)}</ul>}
          </div>}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={submit} disabled={task.kind !== "rank" && (draft === undefined || (Array.isArray(draft) && draft.length === 0) || draft === "")} className={`${btn} bg-[#5141b5] text-white`}><Check className="size-4" aria-hidden />{task.kind === "written" ? "Send" : "Submit"}</button>
            {p.stage + p.task > 0 && <button type="button" onClick={restart} className={`${btn} border-transparent text-sm opacity-70`}><RotateCcw className="size-4" aria-hidden /> Start again</button>}
          </div>
        </section>}
      </div>
    </div>
  </div>;
}
