const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { analyzeEmails } = require("../controllers/emailController");

router.post("/analyze", authMiddleware, analyzeEmails);

module.exports = router;