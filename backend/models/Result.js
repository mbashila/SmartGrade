const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema(
  {
    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Test",
      required: true,
    },
    studentName: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    studentId: {
      type: String,
      trim: true,
    },
    answers: {
      type: [String],
      required: true,
      validate: {
        validator: function (v) {
          return v.every((answer) => /^[A-E]$/.test(answer));
        },
        message: "Answers must be A, B, C, D, or E",
      },
    },
    results: [
      {
        question: Number,
        studentAnswer: String,
        correctAnswer: String,
        isCorrect: Boolean,
      },
    ],
    score: {
      type: Number,
      required: true,
    },
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    correct: {
      type: Number,
      required: true,
    },
    incorrect: {
      type: Number,
      required: true,
    },
    scannedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    scannedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
resultSchema.index({ test: 1, scannedAt: -1 });
resultSchema.index({ studentName: 1 });

module.exports = mongoose.model("Result", resultSchema);
