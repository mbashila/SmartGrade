const mongoose = require("mongoose");

const testSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["mcq", "essay", "phrase"],
      default: "mcq",
    },
    name: {
      type: String,
      required: [true, "Test name is required"],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    totalQuestions: {
      type: Number,
      min: [1, "Must have at least 1 question"],
      required: function () {
        return this.type === "mcq";
      },
    },
    answerKey: {
      type: String,
      required: function () {
        return this.type === "mcq";
      },
      validate: {
        validator: function (v) {
          if (this.type !== "mcq") return true;
          return /^[A-E]+$/.test(v);
        },
        message: "Answer key must contain only A, B, C, D, or E",
      },
    },
    questions: [
      {
        number: Number,
        text: {
          type: String,
          trim: true,
        },
        lengthType: {
          type: String,
          enum: ["short", "long"],
          default: "short",
        },
      },
    ],
    scoring: {
      method: {
        type: String,
        enum: ["standard", "partial", "custom"],
        default: "standard",
      },
      correct: {
        type: Number,
        default: 1,
      },
      incorrect: {
        type: Number,
        default: 0,
      },
      partial: {
        type: Number,
        default: 0.5,
      },
      allowPartial: {
        type: Boolean,
        default: false,
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Validate answer key length matches total questions (MCQ only)
testSchema.pre("save", function (next) {
  if (this.type === "mcq") {
    if (!this.answerKey || typeof this.answerKey !== "string") {
      return next(new Error("Answer key is required for MCQ tests"));
    }
    if (this.answerKey.length !== this.totalQuestions) {
      return next(
        new Error("Answer key length must match total number of questions")
      );
    }
  }
  next();
});

module.exports = mongoose.model("Test", testSchema);
