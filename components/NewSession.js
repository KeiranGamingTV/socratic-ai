"use client";

import { useEffect, useState } from "react";
import { loadDraft, newId, saveDraft } from "@/lib/storage";
import { LEVELS, LIMITS, SUBJECTS, countWords } from "@/lib/subjects";

const EMPTY = {
  assignment: "",
  subject: "writing",
  kind: "argumentative",
  level: "high",
  fields: {},
  pastedChars: 0,
};

function makeTitle(assignment) {
  const line = assignment.trim().split("\n")[0];
  return line.length > 60 ? `${line.slice(0, 57)}...` : line;
}

export default function NewSession({ onCreate }) {
  const [form, setForm] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const draft = loadDraft();
    if (draft) setForm({ ...EMPTY, ...draft });
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveDraft(form);
  }, [form, ready]);

  const subject = SUBJECTS[form.subject];
  const totalChars = subject.fields.reduce((sum, f) => sum + (form.fields[f.id] || "").length, 0);
  const pastedShare = totalChars ? Math.min(1, form.pastedChars / totalChars) : 0;
  const fieldsReady = subject.fields.every((f) => countWords(form.fields[f.id]) >= f.minWords);
  const canSubmit = form.assignment.trim() && fieldsReady && !checking;

  function set(patch) {
    setForm((f) => ({ ...f, ...patch }));
    setFeedback(null);
  }

  function chooseSubject(id) {
    set({ subject: id, kind: SUBJECTS[id].kinds[0].id });
  }

  function setField(id, value) {
    set({ fields: { ...form.fields, [id]: value } });
  }

  function trackPaste(event) {
    const pasted = event.clipboardData.getData("text").length;
    if (pasted > 0) setForm((f) => ({ ...f, pastedChars: f.pastedChars + pasted }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!canSubmit) return;
    setChecking(true);
    setFeedback(null);
    const payload = {
      subject: form.subject,
      kind: form.kind,
      level: form.level,
      assignment: form.assignment,
      fields: Object.fromEntries(subject.fields.map((f) => [f.id, form.fields[f.id] || ""])),
      pastedChars: form.pastedChars,
    };
    try {
      const res = await fetch("/api/gate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session: payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      if (!data.ok) {
        setFeedback({ type: "warn", text: data.feedback });
        return;
      }
      const now = Date.now();
      onCreate({
        ...payload,
        id: newId(),
        title: makeTitle(form.assignment),
        createdAt: now,
        updatedAt: now,
        likelyAI: data.likelyAI,
        gateFeedback: data.feedback,
        messages: [],
        rubric: null,
        summary: null,
        finished: false,
      });
      saveDraft(null);
    } catch (error) {
      setFeedback({ type: "error", text: error.message });
    } finally {
      setChecking(false);
    }
  }

  if (!ready) return null;

  return (
    <form className="new-session" onSubmit={submit}>
      <div className="intro">
        <h1>Think it through first.</h1>
        <p className="muted">
          Maieutic won't hand you answers. Share the assignment and your own first attempt, and it will
          ask the questions that help you work out the rest.
        </p>
      </div>

      <section className="card">
        <h2 className="step">
          <span>1</span> The assignment
        </h2>
        <label className="label" htmlFor="assignment">
          Paste or type the question, prompt, or assignment
        </label>
        <textarea
          id="assignment"
          rows={4}
          maxLength={LIMITS.assignment}
          value={form.assignment}
          onChange={(e) => set({ assignment: e.target.value })}
          placeholder="e.g. Was the Treaty of Versailles a main cause of World War II? Use evidence."
        />

        <div className="label">Subject</div>
        <div className="segmented" role="radiogroup" aria-label="Subject">
          {Object.entries(SUBJECTS).map(([id, s]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={form.subject === id}
              className={form.subject === id ? "selected" : ""}
              onClick={() => chooseSubject(id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="row">
          <label className="field">
            <span className="label">Type of task</span>
            <select value={form.kind} onChange={(e) => set({ kind: e.target.value })}>
              {subject.kinds.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="label">Level</span>
            <select value={form.level} onChange={(e) => set({ level: e.target.value })}>
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="card">
        <h2 className="step">
          <span>2</span> Your attempt
        </h2>
        <p className="muted small">The tutor unlocks once you've shown your own thinking. Rough is fine.</p>
        {subject.fields.map((f) => {
          const words = countWords(form.fields[f.id]);
          const met = words >= f.minWords;
          return (
            <div key={f.id} className="gate-field">
              <label className="label" htmlFor={`field-${f.id}`}>
                {f.label}
              </label>
              <span className="hint">{f.hint}</span>
              <textarea
                id={`field-${f.id}`}
                rows={f.rows}
                maxLength={LIMITS.field}
                value={form.fields[f.id] || ""}
                onChange={(e) => setField(f.id, e.target.value)}
                onPaste={trackPaste}
              />
              <span className={`counter ${met ? "met" : ""}`}>
                {words} / {f.minWords} words{met ? " ✓" : ""}
              </span>
            </div>
          );
        })}

        {pastedShare > 0.3 && (
          <p className="notice notice-warn">
            Pasted text flagged. That's okay, but the tutor will ask you to explain it in your own words.
          </p>
        )}
        {feedback && <p className={`notice notice-${feedback.type}`}>{feedback.text}</p>}

        <button type="submit" className="btn btn-primary btn-block" disabled={!canSubmit}>
          {checking ? "Reading your work..." : "Start thinking with the tutor"}
        </button>
      </section>
    </form>
  );
}