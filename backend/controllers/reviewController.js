const mongoose = require("mongoose");
const Review = require("../models/Review");

// CREATE REVIEW
const createReview = async (req, res) => {
    try {
        const { gameId, rating, review = "" } = req.body || {};

        // Validate game ID
        if (!Number.isSafeInteger(gameId) || gameId <= 0) {
            return res.status(400).json({
                message: "Invalid game ID."
            });
        }

        // Validate rating
        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return res.status(400).json({
                message: "Rating must be an integer between 1 and 5."
            });
        }

        // Validate review text
        if (
            typeof review !== "string" ||
            review.trim().length > 2000
        ) {
            return res.status(400).json({
                message: "Review cannot exceed 2000 characters."
            });
        }

        // Check existing review
        const existingReview = await Review.findOne({
            user: req.user._id,
            gameId: gameId
        });

        if (existingReview) {
            return res.status(409).json({
                message: "You have already reviewed this game."
            });
        }

        // Create review
        const newReview = await Review.create({
            user: req.user._id,
            gameId: gameId,
            rating: rating,
            review: review.trim()
        });

        res.status(201).json({
            message: "Review created successfully.",
            review: newReview
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "You have already reviewed this game."
            });
        }

        console.error("Create review error:", error.name);

        res.status(500).json({
            message: "Failed to create review."
        });
    }
};


// GET GAME REVIEWS
const getGameReviews = async (req, res) => {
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

        const reviews = await Review.find({
            gameId: Number(gameId)
        })
            .populate("user", "username")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: reviews.length,
            reviews: reviews
        });

    } catch (error) {
        console.error("Get game reviews error:", error.name);

        res.status(500).json({
            message: "Failed to fetch game reviews."
        });
    }
};


// GET MY REVIEWS
const getMyReviews = async (req, res) => {
    try {
        const reviews = await Review.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: reviews.length,
            reviews: reviews
        });

    } catch (error) {
        console.error("Get my reviews error:", error.name);

        res.status(500).json({
            message: "Failed to fetch your reviews."
        });
    }
};


// UPDATE REVIEW
const updateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, review } = req.body || {};

        // Validate review ID
        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid review ID."
            });
        }

        // Validate rating
        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return res.status(400).json({
                message: "Rating must be an integer between 1 and 5."
            });
        }

        // Validate review text
        if (
            typeof review !== "string" ||
            review.trim().length > 2000
        ) {
            return res.status(400).json({
                message: "Review cannot exceed 2000 characters."
            });
        }

        // Find and update only the user's own review
        const updatedReview = await Review.findOneAndUpdate(
            {
                _id: id,
                user: req.user._id
            },
            {
                $set: {
                    rating: rating,
                    review: review.trim()
                }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedReview) {
            return res.status(404).json({
                message: "Review not found."
            });
        }

        res.status(200).json({
            message: "Review updated successfully.",
            review: updatedReview
        });

    } catch (error) {
        console.error("Update review error:", error.name);

        res.status(500).json({
            message: "Failed to update review."
        });
    }
};


// DELETE REVIEW
const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate review ID
        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid review ID."
            });
        }

        // Delete only the user's own review
        const deletedReview = await Review.findOneAndDelete({
            _id: id,
            user: req.user._id
        });

        if (!deletedReview) {
            return res.status(404).json({
                message: "Review not found."
            });
        }

        res.status(200).json({
            message: "Review deleted successfully."
        });

    } catch (error) {
        console.error("Delete review error:", error.name);

        res.status(500).json({
            message: "Failed to delete review."
        });
    }
};


// EXPORT CONTROLLERS
module.exports = {
    createReview,
    getGameReviews,
    getMyReviews,
    updateReview,
    deleteReview
};