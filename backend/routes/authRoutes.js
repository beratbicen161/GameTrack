const express = require("express");

const {
    register,
    login
} = require("../controllers/authController");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Get current user
router.get("/me", protect, (req, res) => {
    res.status(200).json({
        user: {
            id: req.user._id,
            username: req.user.username,
            email: req.user.email,
            bio: req.user.bio,
            favorites: req.user.favorites
        }
    });
});

module.exports = router;