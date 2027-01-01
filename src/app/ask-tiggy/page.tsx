"use client";

import { useEffect, useRef, useState } from "react";

import Link from "next/link";

import { ArrowLeft, MessageSquarePlus, X } from "lucide-react";

import { Tiggy, type TiggyAction } from "@/components/tiggy";
import { PromptInput } from "@/components/ui/ai-chat-input";
import { type ChatMode, type Turn } from "@/lib/tiggy-chat";
import "./chat.css";

type Source = { name: string; pages: string[] };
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
  const [account, setAccount] = useState<Account | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [source, setSource] = useState(""),
    [label, setLabel] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]),
    [pending, setPending] = useState<Turn | null>(null);
  const [draft, setDraft] = useState(""),
    [error, setError] = useState(""),
    [reading, setReading] = useState(false);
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
          const saved = JSON.parse(
            localStorage.getItem("study.v1." + user.id) || "{}",
          );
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
  function choose(doc?: Source) {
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
      const { extract } = await import(/* webpackIgnore: true */ entry);
      if (/\.(docx|pptx)$/i.test(file.name)) {
        const zip = "/tiggy-study/vendor/zip.js";
        await import(/* webpackIgnore: true */ zip);
      }
      const pages: string[] = await extract(file);
      if (!pages.some((p) => p.trim()))
        throw Error("No readable text. Try a different file.");
      choose({ name: file.name, pages });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read this file.");
    } finally {
      setReading(false);
    }
  }
  async function send(question: string, mode: ChatMode) {
    if (!account?.ai || controller.current || reading) return;
    const abort = new AbortController();
    controller.current = abort;
    setError("");
    setDraft("");
    setPending({ question, answer: "" });
    let answer = "";
    try {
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
      setTurns((t) => [...t, { question, answer }]);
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
  const busy = !!pending || reading;
  const action: TiggyAction = reading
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
          <a href="/tiggy-study/index.html">
            <ArrowLeft size={18} /> Dashboard
          </a>
          <strong>Ask Tiggy</strong>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setTurns([]);
              choose();
              setDraft("");
            }}
          >
            <MessageSquarePlus size={18} /> New chat
          </button>
        </header>
        <div className="chat-layout">
          <div className="scene">
            <Tiggy action={action} className="scene-art" />
            <div>
              <h1>
                {reading
                  ? "Reading your file"
                  : pending
                    ? "Thinking…"
                    : turns.length
                      ? "Keep going"
                      : "Ask Tiggy"}
              </h1>
              <p>Ask a study question or bring in your lecture notes.</p>
            </div>
          </div>
          <section aria-label="Study conversation">
            <div ref={log} className="messages" role="log" aria-live="polite">
              {!turns.length && !pending && (
                <div className="welcome">
                  <h2>What are you working on?</h2>
                  {[
                    "Explain this topic in simple terms",
                    "Quiz me on my notes",
                    "Help me plan my revision",
                  ].map((text, i) => (
                    <button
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
                      onChange={(e) => setSource(e.target.value)}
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
            {account && !account.ai && (
              <p role="status">
                AI is offline.{" "}
                <Link className="underline" href="/tiggy">
                  Practise with local cards
                </Link>
              </p>
            )}
            <PromptInput
              attached={!!label}
              value={draft}
              onChange={setDraft}
              onSubmit={send}
              onFile={attach}
              onStop={() => controller.current?.abort()}
              busy={!!pending}
              disabled={!account?.ai || reading}
              premium={account?.premium === true}
            />
            <small>
              Sending uses a Tiggy credit and shares the excerpt and recent
              messages with the AI provider. Check answers against your notes.
            </small>
          </section>
        </div>
      </div>
    </div>
  );
}
