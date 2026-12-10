"use client";

import { useState } from "react";

const HINTS = ["Open questions", "Narrower questions", "Concept hint", "Next-step walkthrough"];

export default function ProgressPanel({ status, mobile = false }) {
  const [open, setOpen] = useState(false);
  const checkpoints = status?.checkpoints || [];
  const done = checkpoints.filter((c) => c.done).length;

  const body = (
    <>
      {checkpoints.length === 0 ? (
        <p className="muted small">Your checkpoints will appear after the tutor's first reply.</p>
      ) : (
        <ol className="checkpoints">
          {checkpoints.map((c, i) => (
            <li key={i} className={c.done ? "done" : ""}>
              <span className="check" aria-hidden="true">
                {c.done ? "✓" : i + 1}
              </span>
              <span>
                {c.label}
                <span className="sr-only">{c.done ? " (done)" : " (not yet)"}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
      {status && (
        <div className="hint-level">
          <span className="label">Hint level</span>
          <div className="dots" aria-label={`Hint level ${status.hint} of 3`}>
            {[0, 1, 2, 3].map((n) => (
              <span key={n} className={n <= status.hint ? "on" : ""} />
            ))}
          </div>
          <span className="muted small">{HINTS[status.hint]}</span>
        </div>
      )}
      {status?.solved && <p className="notice notice-success small">Solved, by you.</p>}
    </>
  );

  if (mobile) {
    return (
      <div className="progress-mobile">
        <button type="button" className="progress-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <span>
            Progress {checkpoints.length ? `${done}/${checkpoints.length}` : ""}
          </span>
          <span aria-hidden="true">{open ? "▴" : "▾"}</span>
        </button>
        {open && <div className="progress-body">{body}</div>}
      </div>
    );
  }

  return (
    <aside className="progress-panel" aria-label="Progress">
      <h2>Progress</h2>
      {checkpoints.length > 0 && (
        <div className="bar" aria-hidden="true">
          <span style={{ width: `${(done / checkpoints.length) * 100}%` }} />
        </div>
      )}
      {body}
    </aside>
  );
}