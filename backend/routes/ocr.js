const express = require("express");
const { body, validationResult } = require("express-validator");
const { protect } = require("../middleware/auth");
const { parseQuestions } = require("../services/parser/questionParser");
const parseEssayFromText = require("../utils/parseEssay");
const parsePhraseFromText = require("../utils/parsePhrase");
const parseMCQAnswersFromText = require("../utils/parseMCQAnswers");
const { gradeAnswers } = require("../services/grading/grader");

const { extractText } = require("../services/ocrProvider");
const router = express.Router();

// Require auth for OCR to avoid abuse
router.use(protect);

// @route   POST /api/ocr/mcq
// @desc    Extract MCQ questions and options from an image (base64 or data URL)
// @access  Private
router.post(
  "/mcq",
  [body("image").isString().notEmpty()],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const { image, lang } = req.body;

      // Extract base64 payload
      const base64 = image.includes(",") ? image.split(",").pop() : image;
      const imgBuffer = Buffer.from(base64, "base64");

      // Run OCR
      const text = await extractText(imgBuffer, lang || "eng");

      // Prefer structured parser (uses OpenCV number detection if enabled),
      // falls back internally to text parser
      const { questions, warnings } = await parseQuestions({ imgBuffer, text, lang: lang || "eng" });

      return res.json({
        success: true,
        message: "OCR completed",
        data: {
          questions,
          rawText: text,
          warnings,
        },
      });
    } catch (error) {
      console.error("OCR mcq error:", error);
      return res.status(500).json({
        success: false,
        message: error.message || "Server error",
      });
    }
  }
);

router.post(
  "/mcq-answers",
  [body("image").isString().notEmpty()],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const { image, lang, answerKey } = req.body;
      const base64 = image.includes(",") ? image.split(",").pop() : image;
      const imgBuffer = Buffer.from(base64, "base64");
      const text = await extractText(imgBuffer, lang || "eng");

      const { answers, warnings } = parseMCQAnswersFromText(text);
      let grading = null;
      try {
        if (answerKey) {
          grading = gradeAnswers(answers, answerKey);
        }
      } catch (e) {
        // grading is optional; attach warning instead of failing
        warnings.push("Grading failed: " + (e?.message || e));
      }

      return res.json({
        success: true,
        message: "OCR completed",
        data: { answers, rawText: text, warnings, grading },
      });
    } catch (error) {
      console.error("OCR mcq-answers error:", error);
      return res.status(500).json({ success: false, message: error.message || "Server error" });
    }
  }
);

router.post(
  "/essay",
  [body("image").isString().notEmpty()],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: "Validation failed", errors: errors.array() });
      }
      const { image, lang } = req.body;
      const base64 = image.includes(",") ? image.split(",").pop() : image;
      const imgBuffer = Buffer.from(base64, "base64");
      const text = await extractText(imgBuffer, lang || "eng");
      const { questions, warnings } = parseEssayFromText(text);
      return res.json({ success: true, message: "OCR completed", data: { questions, rawText: text, warnings } });
    } catch (error) {
      console.error("OCR essay error:", error);
      return res.status(500).json({ success: false, message: error.message || "Server error" });
    }
  }
);

router.post(
  "/phrase",
  [body("image").isString().notEmpty()],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: "Validation failed", errors: errors.array() });
      }
      const { image, lang } = req.body;
      const base64 = image.includes(",") ? image.split(",").pop() : image;
      const imgBuffer = Buffer.from(base64, "base64");
      const text = await extractText(imgBuffer, lang || "eng");
      const { questions, warnings } = parsePhraseFromText(text);
      return res.json({ success: true, message: "OCR completed", data: { questions, rawText: text, warnings } });
    } catch (error) {
      console.error("OCR phrase error:", error);
      return res.status(500).json({ success: false, message: error.message || "Server error" });
    }
  }
);

module.exports = router;
