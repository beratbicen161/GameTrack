const express = require("express");

const {
    updateGameStatus,
    getPlayedGames,
    getWishlist,
    getGameStatus
} = require("../controllers/gameListController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.put("/", protect, updateGameStatus);

router.get("/played", protect, getPlayedGames);

router.get("/wishlist", protect, getWishlist);

router.get("/status/:gameId", protect, getGameStatus);

module.exports = router;