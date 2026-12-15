
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getDeadlines,
  createDeadline,
  updateDeadline,
  updateDeadlineStatus,
  deleteDeadline
} = require("../controllers/deadlineController");

router.get("/", authMiddleware, getDeadlines);

router.post("/", authMiddleware, createDeadline);

router.put("/:id", authMiddleware, updateDeadline);

router.patch("/:id/status", authMiddleware, updateDeadlineStatus);

router.delete("/:id", authMiddleware, deleteDeadline);

module.exports = router;
