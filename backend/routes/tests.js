const express = require("express");
const { body, validationResult } = require("express-validator");
const Test = require("../models/Test");
const { protect } = require("../middleware/auth");

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   GET /api/tests
// @desc    Get all tests for current user
// @access  Private
router.get("/", async (req, res) => {
  try {
    const tests = await Test.find({
      createdBy: req.user.id,
      isActive: true,
    })
      .sort({ createdAt: -1 })
      .select("-answerKey"); // Don't send answer key in list

    res.json({
      success: true,
      count: tests.length,
      data: tests,
    });
  } catch (error) {
    console.error("Get tests error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
});

// @route   GET /api/tests/:id
// @desc    Get single test by ID
// @access  Private
router.get("/:id", async (req, res) => {
  try {
    const test = await Test.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    res.json({
      success: true,
      data: test,
    });
  } catch (error) {
    console.error("Get test error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
});

// @route   POST /api/tests
// @desc    Create a new test
// @access  Private
router.post(
  "/",
  [
    body("name").trim().notEmpty(),
    body("subject").trim().notEmpty(),
    body("type").optional().isIn(["mcq", "essay", "phrase"]),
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

      const { name, subject, date, totalQuestions, answerKey, scoring, type = "mcq", questions } =
        req.body;

      if (type === "mcq") {
        if (!Number.isInteger(totalQuestions) || totalQuestions < 1) {
          return res.status(400).json({
            success: false,
            message: "totalQuestions must be a positive integer",
          });
        }
        if (typeof answerKey !== "string" || !/^[A-E]+$/i.test(answerKey)) {
          return res.status(400).json({
            success: false,
            message: "Answer key must contain only A, B, C, D, or E",
          });
        }
        if (answerKey.length !== totalQuestions) {
          return res.status(400).json({
            success: false,
            message: "Answer key length must match total number of questions",
          });
        }
      } else {
        if (!Array.isArray(questions) || questions.length < 1) {
          return res.status(400).json({
            success: false,
            message: "questions array is required for essay/phrase",
          });
        }
      }

      const test = await Test.create({
        type,
        name,
        subject,
        date: date || new Date(),
        totalQuestions: type === "mcq" ? totalQuestions : undefined,
        answerKey: type === "mcq" ? answerKey.toUpperCase() : undefined,
        questions: type === "mcq" ? undefined : questions.map((q, idx) => ({
          number: q.number ?? idx + 1,
          text: q.text,
          lengthType: q.lengthType === "long" ? "long" : "short",
        })),
        scoring: scoring || {
          method: "standard",
          correct: 1,
          incorrect: 0,
          partial: 0.5,
          allowPartial: false,
        },
        createdBy: req.user.id,
      });

      res.status(201).json({
        success: true,
        message: "Test created successfully",
        data: test,
      });
    } catch (error) {
      console.error("Create test error:", error);
      res.status(500).json({
        success: false,
        message: error.message || "Server error",
      });
    }
  }
);

// @route   PUT /api/tests/:id
// @desc    Update a test
// @access  Private
router.put("/:id", async (req, res) => {
  try {
    let test = await Test.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    // Update fields
    const { name, subject, date, answerKey, scoring } = req.body;

    if (name) test.name = name;
    if (subject) test.subject = subject;
    if (date) test.date = date;
    if (answerKey) {
      if (answerKey.length !== test.totalQuestions) {
        return res.status(400).json({
          success: false,
          message: "Answer key length must match total number of questions",
        });
      }
      test.answerKey = answerKey.toUpperCase();
    }
    if (scoring) test.scoring = { ...test.scoring, ...scoring };

    await test.save();

    res.json({
      success: true,
      message: "Test updated successfully",
      data: test,
    });
  } catch (error) {
    console.error("Update test error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
});

// @route   DELETE /api/tests/:id
// @desc    Delete a test (soft delete)
// @access  Private
router.delete("/:id", async (req, res) => {
  try {
    const test = await Test.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    // Soft delete
    test.isActive = false;
    await test.save();

    res.json({
      success: true,
      message: "Test deleted successfully",
    });
  } catch (error) {
    console.error("Delete test error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
});

module.exports = router;
