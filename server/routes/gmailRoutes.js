const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  connectGmail,
  gmailCallback,
  getGmailStatus,
  disconnectGmail,
  getGmailMessages
} = require("../controllers/gmailController");

router.get("/connect", authMiddleware, connectGmail);
router.get("/callback", gmailCallback);
router.get("/status", authMiddleware, getGmailStatus);
router.get("/messages", authMiddleware, getGmailMessages);
router.delete("/disconnect", authMiddleware, disconnectGmail);

module.exports = router;