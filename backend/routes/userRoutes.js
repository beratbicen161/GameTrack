const express = require("express");

const {
    getUserProfile,
    updateProfile,
    updateFavorites,
    getUserStatistics,
    getCommunityReviews
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.get("/community/reviews", getCommunityReviews);

router.get("/profile/:username", getUserProfile);

router.get("/statistics/:username", getUserStatistics);

// Protected routes
router.put("/profile", protect, updateProfile);

router.put("/favorites", protect, updateFavorites);

module.exports = router;