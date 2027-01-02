"use client";

import { useEffect, useRef, useState } from "react";

import {
  ArrowLeft,
  MessageSquarePlus,
  Volume2,
  VolumeX,
  Square,
  X,
} from "lucide-react";

import { useVoice } from "./use-voice";

import { Tiggy, type TiggyAction } from "@/components/tiggy";
import { PromptInput } from "@/components/ui/ai-chat-input";
import { type ChatMode, type Turn } from "@/lib/tiggy-chat";
import "./chat.css";

type Source = { name: string; pages: string[] };
type Practice = {
  q: string;
  a: string;
  apply: string;
  solution: string;
  exam: string;
  rubric: string;
  source: string;
};
type Account = { id: string; premium: boolean; ai: boolean };
const api = "/api/tiggy-study";
function excerpt(pages: string[]) {
  return pages
    .map((p, i) => "Page " + (i + 1) + ": " + p)
    .join("\n")
    .slice(0, 16000);
}
function recent(turns: Turn[]) {
  const history = turns.slice(-4);
  while (
    history.reduce((n, t) => n + t.question.length + t.answer.length, 0) > 6000
  )
    history.shift();
  return history;
}
export default function Chat() {
  const [cloud, setCloud] = useState(false);
  const lastQuiz = useRef<Practice | null>(null);
  const [practice, setPractice] = useState<Practice[]>([]);
  const [position, setPosition] = useState(0);
  const activeCard = practice[position];
  const [account, setAccount] = useState<Account | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [source, setSource] = useState(""),
    [label, setLabel] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]),
    [pending, setPending] = useState<Turn | null>(null);
  const [draft, setDraft] = useState(""),
    [error, setError] = useState(""),
    [reading, setReading] = useState(false);
  const voice = useVoice(setDraft, setError);
  const controller = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const boot = new AbortController();
    void fetch(api, { signal: boot.signal, cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) {
          location.replace("/sign-in?next=/ask-tiggy");
          return;
        }
        if (!r.ok) throw Error();
        const user: Account = await r.json();
        if (boot.signal.aborted) return;
        setAccount(user);
        try {
          const store = "/tiggy-study/workspace.mjs";
          const { loadStudy } = await import(/* webpackIgnore: true */ store);
          const saved = (await loadStudy("study.v1." + user.id)) ?? {};
          if (boot.signal.aborted) return;
          const docs =
            saved.modules?.flatMap((m: { name: string; docs: Source[] }) =>
              m.docs.map((d) => ({ ...d, name: m.name + " · " + d.name })),
            ) ?? [];
          setSources(docs);
        } catch {
          setError("Couldn’t read saved sources. You can still attach a file.");
        }
      })
      .catch(() => {
        if (!boot.signal.aborted)
          setError("Couldn’t connect. Refresh to retry.");
      });
    return () => {
      boot.abort();
      controller.current?.abort();
    };
  }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, pending]);
  function choose(doc?: Source, cards: Practice[] = []) {
    lastQuiz.current = null;
    setPractice(cards);
    setPosition(0);
    if (log.current) log.current.scrollTop = 0;
    setSource(doc ? excerpt(doc.pages) : "");
    setLabel(doc?.name ?? "");
    setError("");
  }
  async function attach(file: File) {
    setReading(true);
    setError("");
    try {
      // Reuse the dashboard's browser-only readers and local PDF worker.
      const entry = "/tiggy-study/import.mjs";
      const { extract, recall } = await import(/* webpackIgnore: true */ entry);
      if (/\.(docx|pptx)$/i.test(file.name)) {
        const zip = "/tiggy-study/vendor/zip.js";
        await import(/* webpackIgnore: true */ zip);
      }
      const pages: string[] = await extract(file);
      if (!pages.some((p) => p.trim()))
        throw Error("No readable text. Try a different file.");
      const cards: Practice[] = recall(pages, file.name);
      choose({ name: file.name, pages }, cards);
      if (!cards.length)
        setError(
          "File attached. For instant practice, try notes with definitions or complete sentences.",
        );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read this file.");
    } finally {
      setReading(false);
    }
  }
  async function send(question: string, mode: ChatMode, spoken = false) {
    if (!account || controller.current || reading) return;
    voice.silence();
    const abort = new AbortController();
    controller.current = abort;
    setError("");
    setDraft("");
    setPending({ question, answer: "" });
    let answer = "";
    try {
      if (!cloud) {
        const entry = "/tiggy-study/tutor.mjs";
        const tutor = await import(/* webpackIgnore: true */ entry);
        const result = await tutor.chat(
          question,
          source,
          label,
          lastQuiz.current,
          abort.signal,
        );
        if (abort.signal.aborted) return;
        lastQuiz.current = result.card ?? null;
        answer = result.answer;
        setTurns((t) => [...t, { question, answer }]);
        if (spoken) voice.play(answer, true);
        return;
      }
      const r = await fetch(api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat: true,
          mode,
          question,
          source,
          history: recent(turns),
        }),
        signal: abort.signal,
      });
      if (!r.ok)
        throw Error(
          r.headers.get("content-type")?.includes("text/plain")
            ? await r.text()
            : "Couldn’t send. Check your connection or sign in again.",
        );
      if (!r.body) throw Error("Empty reply. Try again.");
      const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += value;
        setPending({ question, answer });
      }
      if (!answer.trim()) throw Error("No reply received. Try again.");
      if (abort.signal.aborted) return;
      setTurns((t) => [...t, { question, answer }]);
      if (spoken) voice.play(answer, true);
    } catch (e) {
      setDraft(question);
      setError(
        abort.signal.aborted
          ? "Stopped. Your question is ready to edit."
          : e instanceof Error
            ? e.message
            : "Try again.",
      );
    } finally {
      controller.current = null;
      setPending(null);
    }
  }
  const busy = !!pending || reading || !!voice.recording;
  const action: TiggyAction = voice.recording
    ? "listen"
    : voice.speaking
      ? "talk"
      : reading
        ? "feeding"
        : pending
          ? "think"
          : label
            ? "read"
            : turns.length
              ? "celebrate"
              : "wave";
  return (
    <div className="tiggy-chat">
      <div className="chat-frame">
        <header>
          <a
            href="/tiggy-study/index.html"
            onClick={(event) => {
              if (window.parent !== window) {
                event.preventDefault();
                window.parent.postMessage("tiggy:close", location.origin);
              }
            }}
          >
            <ArrowLeft size={18} /> Dashboard
          </a>
          <strong>Ask Tiggy</strong>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              voice.silence();
              setTurns([]);
              choose();
              setDraft("");
            }}
          >
            <MessageSquarePlus size={18} /> New chat
          </button>
        </header>
        <div className="chat-layout">
          <div className="scene" data-pose={action} ref={voice.face}>
            <Tiggy paper action={action} className="scene-art" />
            <div>
              <h1>
                {voice.recording
                  ? voice.recording
                  : voice.speaking
                    ? "Speaking…"
                    : reading
                      ? "Reading your file"
                      : pending
                        ? "Thinking…"
                        : turns.length
                          ? "Keep going"
                          : "Ask Tiggy"}
              </h1>
              <p>
                <strong>Your AI study tutor</strong>
                <br />
                Ask about your lecture notes or practise a topic out loud.
              </p>
            </div>
          </div>
          <section aria-label="Study conversation">
            <div ref={log} className="messages" role="log" aria-live="polite">
              {activeCard && (
                <div className="turn" key={position + label}>
                  <p className="font-bold">
                    Instant practice · {position + 1} of {practice.length}
                  </p>
                  <small>{activeCard.source} · From the original upload</small>
                  <p className="my-3">{activeCard.q}</p>
                  {!cloud && (
                    <button
                      type="button"
                      className="mb-3 font-bold underline"
                      disabled={busy}
                      onClick={() => {
                        lastQuiz.current = activeCard;
                        setTurns((t) => [
                          ...t,
                          {
                            question: "Quiz me",
                            answer:
                              activeCard.q +
                              " Type your answer below for a practice mark.",
                          },
                        ]);
                      }}
                    >
                      Answer for a mark
                    </button>
                  )}
                  <details>
                    <summary className="cursor-pointer font-bold">
                      Show answer
                    </summary>
                    <p>{activeCard.a}</p>
                  </details>
                  <details className="my-3">
                    <summary className="cursor-pointer font-bold">
                      Apply it
                    </summary>
                    <p>{activeCard.apply}</p>
                    <details>
                      <summary>Check your work</summary>
                      {activeCard.solution}
                    </details>
                  </details>
                  <details>
                    <summary className="cursor-pointer font-bold">
                      Exam practice
                    </summary>
                    <p>{activeCard.exam}</p>
                    <details>
                      <summary>Marking guide</summary>
                      {activeCard.rubric}
                    </details>
                  </details>
                  {practice.length > 1 && (
                    <button
                      className="mt-4 font-bold underline"
                      onClick={() => {
                        lastQuiz.current = null;
                        setPosition((position + 1) % practice.length);
                        if (log.current) log.current.scrollTop = 0;
                      }}
                    >
                      Next question
                    </button>
                  )}
                </div>
              )}
              {!activeCard && !turns.length && !pending && (
                <div className="welcome">
                  <h2>What are you working on?</h2>
                  {[
                    "Explain this topic in simple terms",
                    "Quiz me on my notes",
                    cloud
                      ? "Help me plan my revision"
                      : "Teach me from my slides",
                  ].map((text, i) => (
                    <button
                      disabled={busy}
                      key={text}
                      onClick={() =>
                        setDraft(
                          i === 0
                            ? "Explain this in simple terms: "
                            : i === 1 && !source
                              ? "Quiz me on "
                              : "" + text,
                        )
                      }
                    >
                      {text}
                    </button>
                  ))}
                </div>
              )}
              {[...turns, ...(pending ? [pending] : [])].map((t, i) => (
                <div key={i} className="turn">
                  <p className="question">{t.question}</p>
                  <p className="answer">
                    <b>Tiggy</b>
                    {t.answer || "Thinking…"}
                  </p>
                </div>
              ))}
            </div>
            {sources.length > 0 && (
              <select
                disabled={busy}
                value=""
                aria-label="Choose a saved document"
                onChange={(e) => choose(sources[Number(e.target.value)])}
              >
                <option value="" disabled>
                  Choose a saved document
                </option>
                {sources.map((s, i) => (
                  <option value={i} key={i}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
            <div className="source-tray" data-active={!!label}>
              <div>
                {label && (
                  <div className="excerpt">
                    <div className="flex items-center justify-between gap-2">
                      <b className="truncate">{label}</b>
                      <button
                        disabled={busy}
                        aria-label="Remove document"
                        onClick={() => choose()}
                      >
                        <X size={18} />
                      </button>
                    </div>
                    <textarea
                      aria-label="Editable excerpt"
                      rows={3}
                      disabled={busy}
                      maxLength={16000}
                      value={source}
                      onChange={(e) => {
                        lastQuiz.current = null;
                        setSource(e.target.value);
                      }}
                    />
                    <small>
                      Review before sending · {source.length} / 16,000
                      characters
                    </small>
                  </div>
                )}
              </div>
            </div>
            {error && <p role="alert">{error}</p>}
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <strong>
                {cloud ? "Hosted AI" : "On this device · No credits"}
              </strong>
              {account?.ai && (
                <button
                  type="button"
                  disabled={busy}
                  className="underline"
                  onClick={() => {
                    lastQuiz.current = null;
                    setTurns([]);
                    setCloud(!cloud);
                  }}
                >
                  {cloud
                    ? "Use local tutor"
                    : "Switch to hosted AI (uses credits)"}
                </button>
              )}
            </div>
            <div className="voice-options">
              {voice.audio && (
                <button
                  type="button"
                  aria-pressed={!voice.muted}
                  onClick={voice.toggle}
                >
                  {voice.muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                  {voice.muted ? "Voice replies off" : "Voice replies on"}
                </button>
              )}
              {voice.speaking ? (
                <button type="button" onClick={voice.silence}>
                  <Square size={14} /> Stop audio
                </button>
              ) : voice.audio && turns.length > 0 && !busy ? (
                <button
                  type="button"
                  onClick={() => voice.play(turns[turns.length - 1].answer)}
                >
                  <Volume2 size={16} /> Read aloud
                </button>
              ) : null}
            </div>
            <PromptInput
              voice={{
                supported: !!voice.available,
                status: voice.recording,
                bars: voice.bars,
                start: (mode) =>
                  voice.start(mode, (q, m) => void send(q, m, true)),
                finish: voice.finish,
                cancel: voice.cancel,
              }}
              attached={!!label}
              value={draft}
              onChange={setDraft}
              onSubmit={send}
              onFile={attach}
              onStop={() => controller.current?.abort()}
              busy={!!pending}
              local={!cloud}
              disabled={!account || reading}
              premium={account?.premium === true}
            />
            <small>
              {voice.available === false
                ? "Voice input isn’t supported in this browser. Type your question instead. "
                : voice.available
                  ? "Tap the mic and speak. Your question sends when you pause. Your browser may process audio online. "
                  : ""}
              {voice.available && !voice.audio
                ? "Spoken replies aren’t available here. "
                : ""}
              {cloud
                ? "Sending uses a credit and shares the excerpt and recent messages with the AI provider."
                : "Attach notes or choose a saved source. The local tutor uses the excerpt and downloads about 34 MB on first use. Marks are practice estimates."}
            </small>
          </section>
        </div>
      </div>
    </div>
  );
}
