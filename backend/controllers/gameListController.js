const GameList = require("../models/GameList");

// UPDATE GAME STATUS
const updateGameStatus = async (req, res) => {
    try {
        const { gameId, played, wishlist } = req.body || {};

        if (!Number.isSafeInteger(gameId) || gameId <= 0) {
            return res.status(400).json({
                message: "Invalid game ID."
            });
        }

        if (
            typeof played !== "boolean" ||
            typeof wishlist !== "boolean"
        ) {
            return res.status(400).json({
                message: "Played and wishlist must be boolean values."
            });
        }

        // Remove unnecessary records
        if (!played && !wishlist) {
            await GameList.findOneAndDelete({
                user: req.user._id,
                gameId: gameId
            });

            return res.status(200).json({
                message: "Game removed from your lists.",
                gameId,
                played: false,
                wishlist: false
            });
        }

        const game = await GameList.findOneAndUpdate(
            {
                user: req.user._id,
                gameId: gameId
            },
            {
                $set: {
                    played: played,
                    wishlist: wishlist
                }
            },
            {
                upsert: true,
                returnDocument: "after",
                runValidators: true
            }
        );

        res.status(200).json({
            message: "Game status updated successfully.",
            game: game
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Game status conflict. Please retry."
            });
        }

        console.error("Update game status error:", error.name);

        res.status(500).json({
            message: "Failed to update game status."
        });
    }
};


// GET PLAYED GAMES
const getPlayedGames = async (req, res) => {
    try {
        const games = await GameList.find({
            user: req.user._id,
            played: true
        }).sort({ updatedAt: -1 });

        res.status(200).json({
            count: games.length,
            games: games
        });

    } catch (error) {
        console.error("Get played games error:", error.name);

        res.status(500).json({
            message: "Failed to fetch played games."
        });
    }
};


// GET WISHLIST
const getWishlist = async (req, res) => {
    try {
        const games = await GameList.find({
            user: req.user._id,
            wishlist: true
        }).sort({ updatedAt: -1 });

        res.status(200).json({
            count: games.length,
            games: games
        });

    } catch (error) {
        console.error("Get wishlist error:", error.name);

        res.status(500).json({
            message: "Failed to fetch wishlist."
        });
    }
};


// GET SINGLE GAME STATUS
const getGameStatus = async (req, res) => {
    try {
        const { gameId } = req.params;

        if (
            !/^\d+$/.test(gameId) ||
            !Number.isSafeInteger(Number(gameId)) ||
            Number(gameId) <= 0
        ) {
            return res.status(400).json({
                message: "Invalid game ID."
            });
        }

        const game = await GameList.findOne({
            user: req.user._id,
            gameId: Number(gameId)
        });

        res.status(200).json({
            gameId: Number(gameId),
            played: game ? game.played : false,
            wishlist: game ? game.wishlist : false
        });

    } catch (error) {
        console.error("Get game status error:", error.name);

        res.status(500).json({
            message: "Failed to fetch game status."
        });
    }
};


module.exports = {
    updateGameStatus,
    getPlayedGames,
    getWishlist,
    getGameStatus
};