const express = require("express");
const router = express.Router();

// Feedback Schema (you'll need to create this model)
const feedbackSchema = {
  name: String,
  email: String,
  category: String,
  rating: Number,
  message: String,
  userId: String,
  userType: String,
  status: { type: String, default: "pending" }, // pending, reviewed, resolved
  createdAt: { type: Date, default: Date.now },
};

// Temporary storage (replace with MongoDB model)
let feedbacks = [];

// Submit feedback
router.post("/submit", async (req, res) => {
  console.log("📝 Feedback submission received:", req.body);

  try {
    const { name, email, category, rating, message, userId, userType } =
      req.body;

    // Validation
    if (!name || !email || !category || !rating || !message) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    // Create feedback entry
    const feedback = {
      id: Date.now().toString(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      category,
      rating: parseInt(rating),
      message: message.trim(),
      userId: userId || null,
      userType: userType || "guest",
      status: "pending",
      createdAt: new Date(),
    };

    // Store feedback (replace with database save)
    feedbacks.push(feedback);

    console.log("✅ Feedback stored successfully:", feedback.id);

    res.status(201).json({
      success: true,
      message: "Thank you for your feedback!",
      feedbackId: feedback.id,
    });
  } catch (error) {
    console.error("💥 Feedback submission error:", error);
    res.status(500).json({
      message: "Failed to submit feedback",
      error: error.message,
    });
  }
});

// Get all feedback (Admin only)
router.get("/all", async (req, res) => {
  try {
    // TODO: Add admin authentication middleware

    console.log("📊 Fetching all feedback...");

    res.json({
      success: true,
      count: feedbacks.length,
      feedbacks: feedbacks.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      ),
    });
  } catch (error) {
    console.error("💥 Feedback fetch error:", error);
    res.status(500).json({
      message: "Failed to fetch feedback",
      error: error.message,
    });
  }
});

// Update feedback status (Admin only)
router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const feedback = feedbacks.find((f) => f.id === id);

    if (!feedback) {
      return res.status(404).json({ message: "Feedback not found" });
    }

    feedback.status = status;
    feedback.updatedAt = new Date();

    console.log(`✅ Feedback ${id} status updated to: ${status}`);

    res.json({
      success: true,
      message: "Feedback status updated",
      feedback,
    });
  } catch (error) {
    console.error("💥 Status update error:", error);
    res.status(500).json({
      message: "Failed to update status",
      error: error.message,
    });
  }
});

module.exports = router;
