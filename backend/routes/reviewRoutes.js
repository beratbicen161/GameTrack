const express = require("express");

const {
    createReview,
    getGameReviews,
    getMyReviews,
    updateReview,
    deleteReview
} = require("../controllers/reviewController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Create a review
router.post("/", protect, createReview);

// Get reviews for a game
router.get("/game/:gameId", getGameReviews);

// Get current user's reviews
router.get("/me", protect, getMyReviews);

// Update a review
router.put("/:id", protect, updateReview);

// Delete a review
router.delete("/:id", protect, deleteReview);

module.exports = router;