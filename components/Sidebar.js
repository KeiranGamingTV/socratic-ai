"use client";

import { SUBJECTS } from "@/lib/subjects";

function formatDate(time) {
  return new Date(time).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function Sidebar({ sessions, activeId, open, onSelect, onDelete, onClose }) {
  function remove(event, session) {
    event.stopPropagation();
    if (window.confirm(`Delete "${session.title}"? This can't be undone.`)) onDelete(session.id);
  }

  return (
    <>
      <div className={`scrim ${open ? "show" : ""}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <button type="button" className="btn btn-primary btn-block" onClick={() => onSelect(null)}>
          New session
        </button>
        <nav className="session-list" aria-label="Your sessions">
          {sessions.length === 0 && <p className="muted small">Your sessions will appear here.</p>}
          {sessions.map((s) => (
            <div
              key={s.id}
              role="button"
              tabIndex={0}
              className={`session-item ${s.id === activeId ? "active" : ""}`}
              onClick={() => onSelect(s.id)}
              onKeyDown={(e) => e.key === "Enter" && onSelect(s.id)}
            >
              <span className="session-title">{s.title}</span>
              <span className="session-meta">
                {SUBJECTS[s.subject]?.label} · {formatDate(s.updatedAt || s.createdAt)}
                {s.finished ? " · Finished" : ""}
              </span>
              <button
                type="button"
                className="session-delete"
                onClick={(e) => remove(e, s)}
                aria-label={`Delete ${s.title}`}
              >
                ×
              </button>
            </div>
          ))}
        </nav>
        <p className="muted small sidebar-note">Sessions are saved in this browser only.</p>
      </aside>
    </>
  );
}