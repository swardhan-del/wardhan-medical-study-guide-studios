// Editorial triage only. Shared models often legitimately repeat a prompt.
export function nearDuplicateQuestions(questions, threshold = 0.85) {
  const normal = text => text.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const rows = questions.map(q => ({ id: q.id, text: normal(q.prompt), tokens: new Set(normal(q.prompt).split(' ')) }));
  const candidates = [];
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
    const a = rows[i], b = rows[j];
    if (a.id === b.id || !a.text || !b.text) continue;
    const intersection = [...a.tokens].filter(t => b.tokens.has(t)).length;
    const score = intersection / (a.tokens.size + b.tokens.size - intersection);
    if (a.text === b.text || (Math.min(a.tokens.size, b.tokens.size) >= 8 && score >= threshold)) {
      candidates.push({ ids: [a.id, b.id], similarity: Number(score.toFixed(3)), exactPrompt: a.text === b.text });
    }
  }
  return candidates;
}
