function normalizeKey(answerKey) {
  const map = {};
  if (!answerKey) return map;
  if (Array.isArray(answerKey)) {
    answerKey.forEach((v, i) => {
      const letter = String(v || '').trim().toUpperCase();
      if (letter) map[i + 1] = letter;
    });
    return map;
  }
  if (typeof answerKey === 'object') {
    Object.keys(answerKey).forEach((k) => {
      const num = parseInt(k, 10);
      if (!Number.isFinite(num)) return;
      const letter = String(answerKey[k] || '').trim().toUpperCase();
      if (letter) map[num] = letter;
    });
    return map;
  }
  return map;
}

function normalizeAnswers(answers) {
  const map = {};
  if (!answers) return map;
  if (Array.isArray(answers)) {
    answers.forEach((v, i) => {
      const letter = String(v || '').trim().toUpperCase();
      if (letter) map[i + 1] = letter;
    });
    return map;
  }
  if (typeof answers === 'object') {
    Object.keys(answers).forEach((k) => {
      const num = parseInt(k, 10);
      if (!Number.isFinite(num)) return;
      const letter = String(answers[k] || '').trim().toUpperCase();
      if (letter) map[num] = letter;
    });
    return map;
  }
  return map;
}

function gradeAnswers(detectedAnswers, answerKey) {
  const keyMap = normalizeKey(answerKey);
  const detMap = normalizeAnswers(detectedAnswers);

  const numbers = Object.keys(keyMap).map((n) => parseInt(n, 10)).filter(Number.isFinite).sort((a, b) => a - b);
  const correct = [];
  const wrong = [];
  const unanswered = [];

  for (const n of numbers) {
    const key = keyMap[n];
    const sel = detMap[n];
    if (!sel) {
      unanswered.push(n);
    } else if (sel === key) {
      correct.push({ number: n, selected: sel, correct: key });
    } else {
      wrong.push({ number: n, selected: sel, correct: key });
    }
  }

  return {
    score: correct.length,
    total: numbers.length,
    correct,
    wrong,
    unanswered,
  };
}

module.exports = { gradeAnswers };
