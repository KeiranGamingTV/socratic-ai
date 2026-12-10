const SESSIONS_KEY = "maieutic.sessions.v1";
const DRAFT_KEY = "maieutic.draft.v1";

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export const loadSessions = () => read(SESSIONS_KEY, []);
export const saveSessions = (sessions) => write(SESSIONS_KEY, sessions);
export const loadDraft = () => read(DRAFT_KEY, null);
export const saveDraft = (draft) => write(DRAFT_KEY, draft);

export function newId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function sessionPayload(session) {
  return {
    subject: session.subject,
    kind: session.kind,
    level: session.level,
    assignment: session.assignment,
    fields: session.fields,
    pastedChars: session.pastedChars,
    likelyAI: session.likelyAI,
  };
}