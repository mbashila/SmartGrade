const parseMCQsFromText = require('../../utils/parseMCQ');
const { detectQuestionNumbers } = require('../opencv/questionDetector');

async function parseQuestions({ imgBuffer, text, lang = 'eng' }) {
  // Base parse from text only
  const base = parseMCQsFromText(text || '');
  const questions = base.questions || [];
  const warnings = Array.isArray(base.warnings) ? [...base.warnings] : [];

  // Optional: refine numbers with OpenCV detection (left margin numbers)
  let detections = [];
  try {
    if (process.env.OCR_QNUM_DETECT === '1' && imgBuffer) {
      detections = await detectQuestionNumbers(imgBuffer, lang);
    }
  } catch (e) {
    warnings.push('Question number detection failed: ' + (e?.message || e));
  }

  if (detections.length > 0 && questions.length > 0) {
    // Sort detected numbers by y position ascending
    detections.sort((a, b) => a.y - b.y);

    // Assign detected numbers to parsed questions in order if counts are close
    const limit = Math.min(detections.length, questions.length);
    for (let i = 0; i < limit; i++) {
      if (Number.isFinite(detections[i].number)) {
        questions[i].number = detections[i].number;
      }
    }
  }

  return { questions, warnings };
}

module.exports = { parseQuestions };
