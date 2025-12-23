// Heuristic parser to extract MCQ questions and options from OCR text
// Supports patterns like:
// 1. Question text
// A) option one
// B) option two
// C) option three
// D) option four
// And inline forms like: 1) Question text A. opt B. opt C. opt D. opt
// Also handles loose formats where question number may appear alone or with minimal punctuation

// Option line: A) text, A. text, A: text, (A) text, a- text, etc.
const OPTION_RE = /^\s*\(?([A-Ea-e])\)?[\).:\-]?\s+(.*\S)\s*$/;
// Question start: 1. text, 1) text, 1: text, 1- text, or just "1" alone on a line
const QUESTION_START_RE = /^\s*(\d{1,3})\s*[\).:\-]?\s*(.*)?$/;
// Inline options pattern to split "A. foo B. bar C. baz D. qux" within a line
const INLINE_OPTIONS_RE = /\b([A-Ea-e])[\).:\-]\s*([^A-Ea-e]+?)(?=\s+[A-Ea-e][\).:\-]|$)/gi;

function flushQuestion(current, out, warnings) {
  if (!current) return;
  // Normalize options order
  const order = ["A", "B", "C", "D", "E"];
  const options = {};
  let count = 0;
  for (const key of order) {
    if (current.options[key]) {
      options[key] = current.options[key].trim();
      count++;
    }
  }
  // STRICT: Only accept as a valid MCQ if it has at least 2 options (A, B, C, D, E)
  // This filters out titles, headers, and random numbered lines
  if (count >= 2) {
    out.push({
      number: current.number,
      text: (current.text || "").trim(),
      options,
    });
  } else {
    // Not a valid MCQ - likely a title or header
    warnings.push(`Line "${(current.text || "").slice(0, 40)}..." skipped: not enough options (need A, B, C, D).`);
  }
}

function parseMCQsFromText(input) {
  const lines = input
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trimEnd());

  const questions = [];
  const warnings = [];
  let current = null;

  // Helper to extract inline options from a line like "A. foo B. bar C. baz D. qux"
  function extractInlineOptions(text) {
    const opts = {};
    let m;
    const re = new RegExp(INLINE_OPTIONS_RE.source, "gi");
    while ((m = re.exec(text)) !== null) {
      const letter = m[1].toUpperCase();
      const val = m[2].trim();
      if (val) opts[letter] = val;
    }
    return opts;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Detect start of a new question (number at start)
    const qMatch = line.match(QUESTION_START_RE);
    if (qMatch) {
      // Flush previous question
      flushQuestion(current, questions, warnings);
      const num = Number(qMatch[1]);
      let rest = (qMatch[2] || "").trim();
      // Check if rest contains inline options
      const inlineOpts = extractInlineOptions(rest);
      if (Object.keys(inlineOpts).length >= 2) {
        // Remove options from rest to get question text
        const textPart = rest.replace(INLINE_OPTIONS_RE, "").trim();
        current = { number: num, text: textPart, options: inlineOpts };
      } else {
        current = { number: num, text: rest, options: {} };
      }
      continue;
    }

    // If within a question, try option line
    const oMatch = line.match(OPTION_RE);
    if (current && oMatch) {
      const letter = oMatch[1].toUpperCase();
      const text = oMatch[2];
      if (!current.options[letter]) {
        current.options[letter] = text;
      } else {
        current.options[letter] += " " + text;
      }
      continue;
    }

    // Check if line itself has inline options (no question number)
    const inlineOpts = extractInlineOptions(line);
    if (current && Object.keys(inlineOpts).length >= 2) {
      Object.assign(current.options, inlineOpts);
      continue;
    }

    // Otherwise, treat as continuation of question text (if no options yet)
    if (current && Object.keys(current.options).length === 0) {
      current.text = `${current.text ? current.text + " " : ""}${line}`;
      continue;
    }

    // Or continuation of the last option (for wrapped lines)
    if (current && Object.keys(current.options).length > 0) {
      const lastKey = Object.keys(current.options).sort().pop();
      if (lastKey) {
        current.options[lastKey] += " " + line;
        continue;
      }
    }

    // Do NOT start implicit questions from random lines (avoids titles becoming questions)
    // Only numbered lines can start questions
  }

  // Flush last question
  flushQuestion(current, questions, warnings);

  if (questions.length === 0) {
    warnings.push("No MCQs detected. Ensure the image is clear and contains numbered questions with labeled options A-E.");
  }

  return { questions, warnings };
}

module.exports = parseMCQsFromText;
