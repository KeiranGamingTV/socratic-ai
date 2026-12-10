"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { splitStatus } from "@/lib/status";
import { sessionPayload } from "@/lib/storage";
import { LEVELS, LIMITS, SUBJECTS, getKind } from "@/lib/subjects";
import Markdown from "./Markdown";
import ProgressPanel from "./ProgressPanel";
import ReviewCard from "./ReviewCard";

export default function TutorView({ session, onUpdate, onNew }) {
  const [input, setInput] = useState("");
  const [inputPasted, setInputPasted] = useState(false);
  const [streaming, setStreaming] = useState(null);
  const [error, setError] = useState(null);
  const [reviewing, setReviewing] = useState(null);
  const [showWork, setShowWork] = useState(false);
  const startedRef = useRef(false);
  const abortRef = useRef(null);
  const endRef = useRef(null);

  const subject = SUBJECTS[session.subject];
  const busy = streaming !== null || reviewing !== null;

  const parsed = useMemo(() => {
    let wasSolved = false;
    let latest = null;
    const items = session.messages.map((m) => {
      if (m.role !== "assistant") return { ...m, text: m.content };
      const { text, status } = splitStatus(m.content);
      const solvedNow = Boolean(status?.solved && !wasSolved);
      if (status) {
        latest = status;
        wasSolved = wasSolved || status.solved;
      }
      return { ...m, text, solvedNow };
    });
    return { items, status: latest };
  }, [session.messages]);

  useEffect(() => {
    if (!startedRef.current && session.messages.length === 0 && !session.finished) {
      startedRef.current = true;
      requestReply([]);
    }
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
        startedRef.current = false;
      }
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [session.messages.length, streaming, session.rubric, session.summary]);

  async function requestReply(messages) {
    setError(null);
    setStreaming("");
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session: sessionPayload(session), messages }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setStreaming(full);
      }
      if (!full.trim()) throw new Error("The tutor didn't respond. Please try again.");
      onUpdate((s) => ({ ...s, messages: [...messages, { role: "assistant", content: full }] }));
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message || "Connection lost. Please try again.");
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setStreaming(null);
      }
    }
  }

  function send(event) {
    event?.preventDefault();
    const content = input.trim();
    if (!content || busy || session.finished) return;
    const messages = [...session.messages, { role: "user", content, pasted: inputPasted }];
    onUpdate((s) => ({ ...s, messages }));
    setInput("");
    setInputPasted(false);
    requestReply(messages);
  }

  function retry() {
    if (session.messages.length % 2 === 0) requestReply(session.messages);
  }

  function onKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) send(event);
  }

  function onPaste(event) {
    if (event.clipboardData.getData("text").length > 40) setInputPasted(true);
  }

  async function review(mode) {
    setError(null);
    setReviewing(mode);
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session: sessionPayload(session), messages: session.messages, mode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      onUpdate((s) =>
        mode === "summary"
          ? { ...s, summary: data.result, finished: true }
          : { ...s, rubric: { ...data.result, at: s.messages.length } }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setReviewing(null);
    }
  }

  const streamText = streaming !== null ? splitStatus(streaming).text : null;
  const canRetry = error && streaming === null && session.messages.length % 2 === 0 && !session.finished;

  return (
    <div className="tutor">
      <div className="tutor-main">
        <div className="session-head">
          <h1 className="session-heading">{session.title}</h1>
          <div className="chips">
            <span className="chip">{subject?.label}</span>
            <span className="chip">{getKind(session.subject, session.kind)?.label}</span>
            <span className="chip">{LEVELS.find((l) => l.id === session.level)?.label}</span>
            {session.pastedChars > 0 && <span className="chip chip-warn">Pasted text</span>}
            {session.likelyAI && <span className="chip chip-warn">Possible AI-written draft</span>}
          </div>
          <button type="button" className="link-button" onClick={() => setShowWork((v) => !v)}>
            {showWork ? "Hide" : "Show"} the assignment and your starting work
          </button>
          {showWork && (
            <div className="starting-work">
              <h3>Assignment</h3>
              <p className="pre">{session.assignment}</p>
              {subject?.fields.map((f) => (
                <div key={f.id}>
                  <h3>{f.label}</h3>
                  <p className="pre">{session.fields[f.id]}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <ProgressPanel status={parsed.status} mobile />

        <div className="messages" aria-live="polite">
          {session.gateFeedback && <p className="notice notice-info">{session.gateFeedback}</p>}
          {parsed.items.map((m, i) => (
            <div key={i}>
              <div className={`message ${m.role}`}>
                {m.role === "assistant" ? (
                  <Markdown>{m.text}</Markdown>
                ) : (
                  <p className="pre">{m.text}</p>
                )}
                {m.pasted && <span className="message-flag">Pasted</span>}
              </div>
              {m.solvedNow && (
                <div className="solved">
                  <strong>You figured it out.</strong> That was your thinking, not the tutor's. Explaining why
                  it works is the last step.
                </div>
              )}
              {session.rubric && session.rubric.at === i + 1 && <ReviewCard mode="rubric" data={session.rubric} />}
            </div>
          ))}
          {streamText !== null && (
            <div className="message assistant">
              {streamText ? <Markdown>{streamText}</Markdown> : <span className="typing">Thinking</span>}
            </div>
          )}
          {session.summary && <ReviewCard mode="summary" data={session.summary} />}
          {error && (
            <div className="notice notice-error">
              {error}
              {canRetry && (
                <button type="button" className="btn btn-small btn-ghost" onClick={retry}>
                  Try again
                </button>
              )}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {session.finished ? (
          <div className="composer finished">
            <p className="muted">This session is finished.</p>
            <button type="button" className="btn btn-primary" onClick={onNew}>
              Start a new session
            </button>
          </div>
        ) : (
          <form className="composer" onSubmit={send}>
            <textarea
              rows={2}
              maxLength={LIMITS.message}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              onPaste={onPaste}
              placeholder="Answer in your own words..."
              aria-label="Your reply"
            />
            <div className="composer-actions">
              <div className="composer-tools">
                <button
                  type="button"
                  className="btn btn-ghost btn-small"
                  disabled={busy || session.messages.length < 1}
                  onClick={() => review("rubric")}
                >
                  {reviewing === "rubric" ? "Checking..." : "Check against rubric"}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-small"
                  disabled={busy || session.messages.length < 2}
                  onClick={() => review("summary")}
                >
                  {reviewing === "summary" ? "Summarizing..." : "Finish session"}
                </button>
              </div>
              <button type="submit" className="btn btn-primary" disabled={busy || !input.trim()}>
                Send
              </button>
            </div>
            {inputPasted && <span className="hint">Pasted text will be flagged to the tutor.</span>}
          </form>
        )}
      </div>

      <ProgressPanel status={parsed.status} />
    </div>
  );
}