
const Deadline = require("../models/Deadline");

// Get deadlines for the logged-in user
const getDeadlines = async (req, res) => {
  try {
    const deadlines = await Deadline.find({
      userId: req.user._id
    }).sort({
      deadline: 1,
      createdAt: -1
    });

    return res.json({
      success: true,
      total: deadlines.length,
      deadlines
    });

  } catch (error) {
    console.error("Get deadlines error:", error.message);

    return res.status(500).json({
      message: "Unable to retrieve deadlines"
    });
  }
};

module.exports = { getDeadlines };
