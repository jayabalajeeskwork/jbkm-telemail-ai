
const mongoose = require("mongoose");

const gmailTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    encryptedAccessToken: {
      type: String,
      default: null
    },

    encryptedRefreshToken: {
      type: String,
      default: null
    },

    expiryDate: {
      type: Date,
      default: null
    },

    scope: {
      type: String,
      default: ""
    },

    tokenType: {
      type: String,
      default: "Bearer"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("GmailToken", gmailTokenSchema);
