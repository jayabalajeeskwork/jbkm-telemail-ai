
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getDeadlines
} = require("../controllers/deadlineController");

router.get("/", authMiddleware, getDeadlines);

module.exports = router;
