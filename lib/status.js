const STATUS_RE = /<status>([\s\S]*?)(<\/status>|$)/;

export function splitStatus(content) {
  const match = content.match(STATUS_RE);
  if (!match) return { text: content.trim(), status: null };
  const text = content.slice(0, match.index).trim();
  if (!match[2]) return { text, status: null };
  try {
    const data = JSON.parse(match[1]);
    return {
      text,
      status: {
        checkpoints: Array.isArray(data.checkpoints)
          ? data.checkpoints.filter((c) => c && typeof c.label === "string").slice(0, 6)
          : [],
        hint: Math.max(0, Math.min(3, Number(data.hint) || 0)),
        solved: Boolean(data.solved),
      },
    };
  } catch {
    return { text, status: null };
  }
}

export function stripStatus(content) {
  return splitStatus(content).text;
}