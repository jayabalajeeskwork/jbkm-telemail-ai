
const Deadline = require("../models/Deadline");

// Get all deadlines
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
      success: false,
      message: "Unable to retrieve deadlines"
    });
  }
};

// Create manual deadline
const createDeadline = async (req, res) => {
  try {
    const {
      taskTitle,
      description,
      deadline,
      priority,
      category
    } = req.body;

    if (typeof taskTitle !== "string" || !taskTitle.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required"
      });
    }

    const allowedPriorities = ["high", "medium", "low"];

    const allowedCategories = [
      "payment",
      "meeting",
      "assignment",
      "application",
      "work",
      "personal",
      "other"
    ];

    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority"
      });
    }

    if (category && !allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category"
      });
    }

    const parsedDeadline = deadline ? new Date(deadline) : null;

    if (deadline && isNaN(parsedDeadline.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid deadline date"
      });
    }

    const newDeadline = await Deadline.create({
      userId: req.user._id,
      emailId: `manual-${Date.now()}-${Math.random()}`,
      taskTitle: taskTitle.trim(),
      description: description || "",
      deadline: parsedDeadline,
      hasDeadline: Boolean(parsedDeadline),
      isImportant: true,
      priority: priority || "medium",
      category: category || "other",
      status: "pending",
      source: "manual"
    });

    return res.status(201).json({
      success: true,
      message: "Deadline created successfully",
      deadline: newDeadline
    });

  } catch (error) {
    console.error("Create deadline error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create deadline"
    });
  }
};

// Edit deadline details
const updateDeadline = async (req, res) => {
  try {
    const {
      taskTitle,
      description,
      deadline,
      priority,
      category
    } = req.body;

    if (typeof taskTitle !== "string" || !taskTitle.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required"
      });
    }

    const allowedPriorities = ["high", "medium", "low"];

    const allowedCategories = [
      "payment",
      "meeting",
      "assignment",
      "application",
      "work",
      "personal",
      "other"
    ];

    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority"
      });
    }

    if (category && !allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category"
      });
    }

    const parsedDeadline = deadline ? new Date(deadline) : null;

    if (deadline && isNaN(parsedDeadline.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid deadline date"
      });
    }

    const updatedDeadline = await Deadline.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id
      },
      {
        $set: {
          taskTitle: taskTitle.trim(),
          description: description || "",
          deadline: parsedDeadline,
          hasDeadline: Boolean(parsedDeadline),
          priority: priority || "medium",
          category: category || "other"
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedDeadline) {
      return res.status(404).json({
        success: false,
        message: "Deadline not found"
      });
    }

    return res.json({
      success: true,
      message: "Deadline updated successfully",
      deadline: updatedDeadline
    });

  } catch (error) {
    console.error("Edit deadline error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update deadline"
    });
  }
};

// Update deadline status
const updateDeadlineStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "completed",
      "cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid deadline status"
      });
    }

    const deadline = await Deadline.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id
      },
      {
        $set: { status }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!deadline) {
      return res.status(404).json({
        success: false,
        message: "Deadline not found"
      });
    }

    return res.json({
      success: true,
      message: "Deadline status updated",
      deadline
    });

  } catch (error) {
    console.error("Update deadline status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update deadline"
    });
  }
};

// Delete deadline
const deleteDeadline = async (req, res) => {
  try {
    const deadline = await Deadline.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!deadline) {
      return res.status(404).json({
        success: false,
        message: "Deadline not found"
      });
    }

    return res.json({
      success: true,
      message: "Deadline deleted successfully"
    });

  } catch (error) {
    console.error("Delete deadline error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete deadline"
    });
  }
};

module.exports = {
  getDeadlines,
  createDeadline,
  updateDeadline,
  updateDeadlineStatus,
  deleteDeadline
};
