"use client";

import { useCallback, useEffect, useState } from "react";
import { loadSessions, saveSessions } from "@/lib/storage";
import NewSession from "./NewSession";
import Sidebar from "./Sidebar";
import ThemeToggle from "./ThemeToggle";
import TutorView from "./TutorView";

export default function MaieuticApp() {
  const [sessions, setSessions] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setSessions(loadSessions());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveSessions(sessions);
  }, [sessions, loaded]);

  const updateSession = useCallback((id, update) => {
    setSessions((list) =>
      list.map((s) => (s.id === id ? { ...update(s), updatedAt: Date.now() } : s))
    );
  }, []);

  function createSession(session) {
    setSessions((list) => [session, ...list]);
    setActiveId(session.id);
  }

  function deleteSession(id) {
    setSessions((list) => list.filter((s) => s.id !== id));
    if (activeId === id) setActiveId(null);
  }

  function select(id) {
    setActiveId(id);
    setMenuOpen(false);
  }

  const active = sessions.find((s) => s.id === activeId) || null;

  return (
    <div className="app">
      <header className="topbar">
        <button
          type="button"
          className="btn btn-ghost btn-small menu-button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Sessions"
          aria-expanded={menuOpen}
        >
          Sessions
        </button>
        <button type="button" className="brand" onClick={() => select(null)}>
          Maieutic
        </button>
        <div className="topbar-end">
          <ThemeToggle />
        </div>
      </header>

      <div className="shell">
        <Sidebar
          sessions={sessions}
          activeId={activeId}
          open={menuOpen}
          onSelect={select}
          onDelete={deleteSession}
          onClose={() => setMenuOpen(false)}
        />
        <main className="main">
          {!loaded ? null : active ? (
            <TutorView
              key={active.id}
              session={active}
              onUpdate={(update) => updateSession(active.id, update)}
              onNew={() => select(null)}
            />
          ) : (
            <NewSession onCreate={createSession} />
          )}
        </main>
      </div>
    </div>
  );
}