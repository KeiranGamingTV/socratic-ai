export const RUBRICS = {
  writing: {
    argumentative: [
      "Clear, arguable thesis",
      "Relevant evidence for each claim",
      "Reasoning that connects evidence to claims",
      "Counterarguments acknowledged and answered",
      "Logical organization and transitions",
    ],
    analytical: [
      "Interpretive thesis about the text",
      "Well-chosen quotations or details",
      "Close analysis, not summary",
      "Attention to author's choices and effects",
      "Organization that builds the interpretation",
    ],
    expository: [
      "Clear focus or controlling idea",
      "Accurate, relevant information",
      "Explanations a reader can follow",
      "Logical structure and transitions",
      "Precise word choice",
    ],
    narrative: [
      "Clear point, theme, or reflection",
      "Purposeful sequence of events",
      "Specific, vivid details",
      "Voice and perspective",
      "Meaningful ending",
    ],
  },
  math: {
    problem: [
      "Understands what is being asked",
      "Chooses a sound strategy",
      "Carries out steps accurately",
      "Checks whether the answer makes sense",
    ],
    proof: [
      "States what must be shown",
      "Uses definitions and known results correctly",
      "Each step follows from the last",
      "Reaches the conclusion without gaps",
    ],
    word: [
      "Identifies the quantities and unknowns",
      "Translates the situation into math",
      "Carries out steps accurately",
      "Interprets the result in context, with units",
    ],
  },
  science: {
    concept: [
      "Accurate scientific claim",
      "Evidence or observations that support it",
      "Reasoning using scientific principles",
      "Correct vocabulary",
    ],
    lab: [
      "Testable hypothesis",
      "Variables and controls identified",
      "Data interpreted honestly",
      "Conclusion tied to evidence",
      "Sources of error considered",
    ],
    problem: [
      "Identifies the relevant principle or formula",
      "Sets up the problem correctly",
      "Units and calculations handled carefully",
      "Answer checked for reasonableness",
    ],
  },
  history: {
    essay: [
      "Defensible thesis that answers the question",
      "Specific historical evidence",
      "Use and sourcing of documents",
      "Historical reasoning (cause, change, comparison)",
      "Complexity: other perspectives or counterarguments",
    ],
    short: [
      "Directly answers the question",
      "Specific, accurate evidence",
      "Explains how the evidence supports the answer",
    ],
    source: [
      "Identifies author, audience, and purpose",
      "Places the source in historical context",
      "Explains the source's point of view and limits",
      "Connects the source to the larger question",
    ],
  },
};

export function getRubric(subject, kind) {
  const set = RUBRICS[subject] || {};
  return set[kind] || Object.values(set)[0] || [];
}