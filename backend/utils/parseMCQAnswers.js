function parseMCQAnswersFromText(text) {
  const lines = (text || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const answersMap = new Map();
  const warnings = [];

  const patterns = [
    /^(\d{1,3})\s*[\).:\-]?\s*\(?\s*([A-Ea-e])\s*\)?\b/,
  ];

  for (const raw of lines) {
    const line = raw.replace(/\s{2,}/g, " ");
    let matched = false;
    for (const re of patterns) {
      const m = line.match(re);
      if (m) {
        const qNum = parseInt(m[1], 10);
        const letter = (m[2] || "").toUpperCase();
        if (qNum > 0 && /[A-E]/.test(letter)) {
          if (answersMap.has(qNum)) {
            warnings.push(`Duplicate answer for question ${qNum}, last one kept`);
          }
          answersMap.set(qNum, letter);
          matched = true;
          break;
        }
      }
    }
    if (!matched) {
      if (/^\d{1,3}/.test(line)) {
        warnings.push(`Unrecognized answer line: "${line}"`);
      }
    }
  }

  const maxQ = answersMap.size ? Math.max(...answersMap.keys()) : 0;
  const answers = [];
  for (let i = 1; i <= maxQ; i++) {
    answers.push(answersMap.get(i) || null);
  }

  return { answers, warnings };
}

module.exports = parseMCQAnswersFromText;
