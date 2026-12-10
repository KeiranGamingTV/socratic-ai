export const LEVELS = [
  { id: "middle", label: "Middle school" },
  { id: "high", label: "High school" },
  { id: "college", label: "College" },
];

export const SUBJECTS = {
  writing: {
    label: "Essays & writing",
    kinds: [
      { id: "argumentative", label: "Argumentative / persuasive" },
      { id: "analytical", label: "Literary or text analysis" },
      { id: "expository", label: "Expository / informative" },
      { id: "narrative", label: "Narrative / personal" },
    ],
    fields: [
      {
        id: "thesis",
        label: "Your thesis or main idea",
        hint: "One or two sentences. What are you arguing, explaining, or showing?",
        minWords: 8,
        rows: 2,
      },
      {
        id: "draft",
        label: "Rough draft or outline",
        hint: "Messy is fine. Get your ideas, evidence, and structure down.",
        minWords: 60,
        rows: 9,
      },
    ],
  },
  math: {
    label: "Math",
    kinds: [
      { id: "problem", label: "Solve a problem" },
      { id: "proof", label: "Prove or explain why" },
      { id: "word", label: "Word problem" },
    ],
    fields: [
      {
        id: "attempt",
        label: "Your work so far",
        hint: "Show the steps you tried, even the ones you think are wrong.",
        minWords: 10,
        rows: 7,
      },
      {
        id: "guess",
        label: "Your guess, or exactly where you're stuck",
        hint: "An estimate, a possible answer, or the step that stopped you.",
        minWords: 4,
        rows: 2,
      },
    ],
  },
  science: {
    label: "Science",
    kinds: [
      { id: "concept", label: "Explain a concept or phenomenon" },
      { id: "lab", label: "Lab report or experiment" },
      { id: "problem", label: "Calculation or problem" },
    ],
    fields: [
      {
        id: "hypothesis",
        label: "Your hypothesis or prediction",
        hint: "What do you think happens, or what is the answer, and why?",
        minWords: 8,
        rows: 2,
      },
      {
        id: "reasoning",
        label: "Your reasoning",
        hint: "What you already know, what you observed, or the steps you tried.",
        minWords: 25,
        rows: 7,
      },
    ],
  },
  history: {
    label: "History",
    kinds: [
      { id: "essay", label: "Essay or DBQ" },
      { id: "short", label: "Short answer" },
      { id: "source", label: "Source analysis" },
    ],
    fields: [
      {
        id: "claim",
        label: "Your claim",
        hint: "Your answer to the question, in your own words.",
        minWords: 8,
        rows: 2,
      },
      {
        id: "evidence",
        label: "Evidence you already know",
        hint: "Events, people, dates, or sources that support your claim.",
        minWords: 30,
        rows: 7,
      },
    ],
  },
};

export const LIMITS = {
  assignment: 6000,
  field: 12000,
  message: 4000,
  messages: 60,
};

export function countWords(text) {
  return (text || "").trim().split(/\s+/).filter(Boolean).length;
}

export function getKind(subjectId, kindId) {
  const subject = SUBJECTS[subjectId];
  return subject?.kinds.find((k) => k.id === kindId) || subject?.kinds[0];
}