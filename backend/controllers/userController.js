const mongoose = require("mongoose");
const User = require("../models/User");
const Review = require("../models/Review");
const GameList = require("../models/GameList");

// 1. Kullanıcı profili
const getUserProfile = async (req, res) => {
    try {
        const { username } = req.params;

        const user = await User.findOne({ username })
            .select("username bio favorites createdAt");

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const reviews = await Review.find({
            user: user._id
        }).sort({ createdAt: -1 });

        const playedGames = await GameList.find({
            user: user._id,
            played: true
        }).sort({ updatedAt: -1 });

        const wishlist = await GameList.find({
            user: user._id,
            wishlist: true
        }).sort({ updatedAt: -1 });

        res.status(200).json({
            user,
            reviews,
            playedGames,
            wishlist
        });

    } catch (error) {
        console.error("Profile error:", error.name);

        res.status(500).json({
            message: "Failed to fetch profile."
        });
    }
};

// 2. Profil düzenleme
const updateProfile = async (req, res) => {
    try {
        const { username, bio } = req.body || {};

        if (
            typeof username !== "string" ||
            username.trim().length < 3 ||
            username.trim().length > 30
        ) {
            return res.status(400).json({
                message: "Username must be between 3 and 30 characters."
            });
        }

        if (
            typeof bio !== "string" ||
            bio.trim().length > 300
        ) {
            return res.status(400).json({
                message: "Bio cannot exceed 300 characters."
            });
        }

        const existingUser = await User.findOne({
            username: username.trim(),
            _id: { $ne: req.user._id }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Username is already taken."
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                $set: {
                    username: username.trim(),
                    bio: bio.trim()
                }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).select("username bio favorites createdAt");

        res.status(200).json({
            message: "Profile updated successfully.",
            user
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Username is already taken."
            });
        }

        console.error("Update profile error:", error.name);

        res.status(500).json({
            message: "Failed to update profile."
        });
    }
};

// 3. Favori oyunları güncelleme
const updateFavorites = async (req, res) => {
    try {
        const { favorites } = req.body || {};

        if (!Array.isArray(favorites)) {
            return res.status(400).json({
                message: "Favorites must be an array."
            });
        }

        if (favorites.length > 4) {
            return res.status(400).json({
                message: "You can select up to 4 favorite games."
            });
        }

        const validIds = favorites.every(
            id => Number.isSafeInteger(id) && id > 0
        );

        if (!validIds) {
            return res.status(400).json({
                message: "Invalid game ID."
            });
        }

        if (new Set(favorites).size !== favorites.length) {
            return res.status(400).json({
                message: "Duplicate favorite games are not allowed."
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                $set: { favorites }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).select("username favorites");

        res.status(200).json({
            message: "Favorites updated successfully.",
            favorites: user.favorites
        });

    } catch (error) {
        console.error("Favorites error:", error.name);

        res.status(500).json({
            message: "Failed to update favorites."
        });
    }
};

// 4. Kullanıcı istatistikleri
const getUserStatistics = async (req, res) => {
    try {
        const { username } = req.params;

        const user = await User.findOne({ username });

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const [playedCount, wishlistCount, reviews] =
            await Promise.all([
                GameList.countDocuments({
                    user: user._id,
                    played: true
                }),

                GameList.countDocuments({
                    user: user._id,
                    wishlist: true
                }),

                Review.find({
                    user: user._id
                }).select("rating")
            ]);

        const reviewCount = reviews.length;

        const totalRating = reviews.reduce(
            (total, review) => total + review.rating,
            0
        );

        const averageRating = reviewCount > 0
            ? Number((totalRating / reviewCount).toFixed(2))
            : 0;

        const ratingDistribution = [
            { rating: 1, count: 0 },
            { rating: 2, count: 0 },
            { rating: 3, count: 0 },
            { rating: 4, count: 0 },
            { rating: 5, count: 0 }
        ];

        reviews.forEach(review => {
            ratingDistribution[review.rating - 1].count++;
        });

        res.status(200).json({
            username: user.username,
            playedCount,
            wishlistCount,
            reviewCount,
            averageRating,
            ratingDistribution
        });

    } catch (error) {
        console.error("Statistics error:", error.name);

        res.status(500).json({
            message: "Failed to fetch statistics."
        });
    }
};

// 5. Topluluğun son incelemeleri
const getCommunityReviews = async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate("user", "username")
            .sort({ createdAt: -1 })
            .limit(20);

        res.status(200).json({
            count: reviews.length,
            reviews
        });

    } catch (error) {
        console.error("Community error:", error.name);

        res.status(500).json({
            message: "Failed to fetch community reviews."
        });
    }
};

module.exports = {
    getUserProfile,
    updateProfile,
    updateFavorites,
    getUserStatistics,
    getCommunityReviews
};