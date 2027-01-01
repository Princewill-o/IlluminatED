export const modes = {
  Normal: {
    label: "Detailed walkthrough",
    limit: 900,
    instruction:
      "Explain the reasoning in steps. Include a worked example when helpful.",
  },
  Medium: {
    label: "Short explanation",
    limit: 540,
    instruction: "Give a short explanation and one example in under 140 words.",
  },
  Fast: {
    label: "Key points",
    limit: 320,
    instruction: "Lead with the answer. Use up to 70 words.",
  },
  Fastest: {
    label: "Quick answer",
    limit: 180,
    instruction: "Give a direct answer in at most two short sentences.",
  },
} as const;
export type ChatMode = keyof typeof modes;
export type Turn = { question: string; answer: string };
export function chatSettings(mode: unknown, premium: boolean) {
  if (
    typeof mode !== "string" ||
    !Object.hasOwn(modes, mode) ||
    (mode === "Fastest" && !premium)
  )
    return null;
  return modes[mode as ChatMode];
}
export function conversation(input: unknown): Turn[] | null {
  if (!Array.isArray(input) || input.length > 4) return null;
  let length = 0;
  const turns: Turn[] = [];
  for (const row of input) {
    if (typeof row?.question !== "string" || typeof row.answer !== "string")
      return null;
    length += row.question.length + row.answer.length;
    if (length > 6000) return null;
    turns.push({ question: row.question, answer: row.answer });
  }
  return turns;
}
