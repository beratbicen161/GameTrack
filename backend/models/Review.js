const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        gameId: {
            type: Number,
            required: true
        },

        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
            validate: {
                validator: Number.isInteger,
                message: "Rating must be a whole number."
            }
        },

        review: {
            type: String,
            trim: true,
            default: "",
            maxlength: 2000
        }
    },
    {
        timestamps: true
    }
);

reviewSchema.index(
    { user: 1, gameId: 1 },
    { unique: true }
);

module.exports = mongoose.model("Review", reviewSchema);