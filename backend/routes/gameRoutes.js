const express = require("express");

const {
    getGames,
    searchGames,
    getGameDetails
} = require("../controllers/gameController");

const router = express.Router();

// Get popular games
router.get("/", getGames);

// Search games
router.get("/search", searchGames);

// Get game details
router.get("/:id", getGameDetails);

module.exports = router;