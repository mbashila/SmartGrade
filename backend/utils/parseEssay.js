// Parse essay questions from OCR text.
// Detects numbered questions and groups subsequent lines until next number.

const QUESTION_START_RE = /^\s*(\d{1,3})\s*[\).:\-]\s*(.*\S)?\s*$/;

function parseEssayFromText(input) {
  const lines = input.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim());
  const questions = [];
  const warnings = [];
  let current = null;

  const flush = () => {
    if (!current) return;
    const text = (current.text || "").trim();
    if (text.length > 0) {
      const wordCount = text.split(/\s+/).filter(Boolean).length;
      questions.push({
        number: current.number,
        text,
        lengthType: wordCount > 60 ? "long" : "short",
      });
    }
    current = null;
  };

  for (const raw of lines) {
    if (!raw) continue;
    const q = raw.match(QUESTION_START_RE);
    if (q) {
      flush();
      current = { number: Number(q[1]), text: q[2] || "" };
      continue;
    }
    if (current) {
      current.text = `${current.text ? current.text + " " : ""}${raw}`;
    }
  }
  flush();

  if (questions.length === 0) {
    warnings.push("No essay questions detected. Ensure questions are numbered.");
  }
  return { questions, warnings };
}

module.exports = parseEssayFromText;
