const express = require("express");
const { body, validationResult } = require("express-validator");
const Result = require("../models/Result");
const Test = require("../models/Test");
const { protect } = require("../middleware/auth");

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   POST /api/results
// @desc    Create a new result (scan a test)
// @access  Private
router.post(
  "/",
  [
    body("test").notEmpty(),
    body("studentName").trim().notEmpty(),
    body("answers").isArray().notEmpty(),
  ],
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

      const { test: testId, studentName, studentId, answers } = req.body;

      // Get test
      const test = await Test.findOne({
        _id: testId,
        createdBy: req.user.id,
        isActive: true,
      });

      if (!test) {
        return res.status(404).json({
          success: false,
          message: "Test not found",
        });
      }

      // Validate answers length
      if (answers.length !== test.totalQuestions) {
        return res.status(400).json({
          success: false,
          message: `Answers length must match test questions (${test.totalQuestions})`,
        });
      }

      // Process answers and calculate score
      const results = [];
      let correct = 0;

      for (let i = 0; i < test.totalQuestions; i++) {
        const studentAnswer = answers[i].toUpperCase();
        const correctAnswer = test.answerKey[i].toUpperCase();
        const isCorrect = studentAnswer === correctAnswer;

        if (isCorrect) correct++;

        results.push({
          question: i + 1,
          studentAnswer,
          correctAnswer,
          isCorrect,
        });
      }

      // Calculate score
      const incorrect = test.totalQuestions - correct;
      const score =
        correct * test.scoring.correct + incorrect * test.scoring.incorrect;
      const percentage = (correct / test.totalQuestions) * 100;

      // Create result
      const result = await Result.create({
        test: testId,
        studentName,
        studentId,
        answers: answers.map((a) => a.toUpperCase()),
        results,
        score: Math.round(score * 100) / 100,
        percentage: Math.round(percentage * 100) / 100,
        correct,
        incorrect,
        scannedBy: req.user.id,
      });

      res.status(201).json({
        success: true,
        message: "Result created successfully",
        data: result,
      });
    } catch (error) {
      console.error("Create result error:", error);
      res.status(500).json({
        success: false,
        message: error.message || "Server error",
      });
    }
  }
);

// @route   GET /api/results/test/:testId
// @desc    Get all results for a test
// @access  Private
router.get("/test/:testId", async (req, res) => {
  try {
    // Verify test belongs to user
    const test = await Test.findOne({
      _id: req.params.testId,
      createdBy: req.user.id,
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    const results = await Result.find({ test: req.params.testId })
      .sort({ scannedAt: -1 })
      .populate("scannedBy", "displayName email");

    res.json({
      success: true,
      count: results.length,
      data: results,
    });
  } catch (error) {
    console.error("Get results error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
});

// @route   GET /api/results/:id
// @desc    Get single result by ID
// @access  Private
router.get("/:id", async (req, res) => {
  try {
    const result = await Result.findById(req.params.id).populate(
      "test",
      "name subject totalQuestions"
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found",
      });
    }

    // Verify test belongs to user
    const test = await Test.findById(result.test);
    if (test.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to access this result",
      });
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Get result error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
});

// @route   DELETE /api/results/:id
// @desc    Delete a result
// @access  Private
router.delete("/:id", async (req, res) => {
  try {
    const result = await Result.findById(req.params.id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found",
      });
    }

    // Verify test belongs to user
    const test = await Test.findById(result.test);
    if (test.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this result",
      });
    }

    await Result.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Result deleted successfully",
    });
  } catch (error) {
    console.error("Delete result error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
});

module.exports = router;
