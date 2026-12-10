import { HttpError } from "./http";
import { LEVELS, LIMITS, SUBJECTS, countWords, getKind } from "./subjects";

function text(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function cleanSession(input, { checkWords = false } = {}) {
  const subject = SUBJECTS[input?.subject];
  if (!subject) throw new HttpError(400, "Pick a subject.");
  const level = LEVELS.find((l) => l.id === input.level) || LEVELS[1];
  const kind = getKind(input.subject, input.kind);
  const assignment = text(input.assignment, LIMITS.assignment);
  if (!assignment) throw new HttpError(400, "Paste or type the assignment first.");

  const fields = subject.fields.map((field) => {
    const value = text(input.fields?.[field.id], LIMITS.field);
    if (checkWords && countWords(value) < field.minWords) {
      throw new HttpError(400, `"${field.label}" needs at least ${field.minWords} words.`);
    }
    return { ...field, value };
  });

  const typed = fields.reduce((sum, f) => sum + f.value.length, 0);
  const pastedChars = Math.max(0, Math.min(Number(input.pastedChars) || 0, typed));

  return {
    subject: input.subject,
    subjectLabel: subject.label,
    kind: kind.id,
    kindLabel: kind.label,
    level: level.id,
    levelLabel: level.label,
    assignment,
    fields,
    pastedRatio: typed ? pastedChars / typed : 0,
    likelyAI: Boolean(input.likelyAI),
  };
}

export function cleanMessages(input) {
  if (!Array.isArray(input)) return [];
  if (input.length > LIMITS.messages) {
    throw new HttpError(400, "This session is very long. Finish it and start a new one to keep going.");
  }
  return input.map((m, i) => {
    const role = i % 2 === 0 ? "assistant" : "user";
    if (m?.role !== role) throw new HttpError(400, "Invalid conversation.");
    const content = text(m.content, role === "user" ? LIMITS.message : LIMITS.message * 2);
    if (!content) throw new HttpError(400, "Messages can't be empty.");
    return { role, content, pasted: role === "user" && Boolean(m.pasted) };
  });
}