
const mongoose = require("mongoose");

const deadlineSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    emailId: {
      type: String,
      required: true
    },

    threadId: {
      type: String,
      default: ""
    },

    subject: {
      type: String,
      default: ""
    },

    from: {
      type: String,
      default: ""
    },

    emailDate: {
      type: String,
      default: ""
    },

    taskTitle: {
      type: String,
      required: true
    },

    description: {
      type: String,
      default: ""
    },

    deadline: {
      type: Date,
      default: null
    },

    isImportant: {
      type: Boolean,
      default: false
    },

    hasDeadline: {
      type: Boolean,
      default: false
    },

    priority: {
      type: String,
      enum: ["high", "medium", "low"],
      default: "low"
    },

    category: {
      type: String,
      enum: [
        "payment",
        "meeting",
        "assignment",
        "application",
        "work",
        "personal",
        "other"
      ],
      default: "other"
    },

    status: {
      type: String,
      enum: ["pending", "completed", "cancelled", "expired"],
      default: "pending"
    },

    source: {
      type: String,
      default: "gmail"
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate records for the same user's email
deadlineSchema.index(
  { userId: 1, emailId: 1 },
  { unique: true }
);

module.exports = mongoose.model("Deadline", deadlineSchema);
