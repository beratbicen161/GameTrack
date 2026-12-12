const mongoose = require("mongoose");

const gameListSchema = new mongoose.Schema(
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

        played: {
            type: Boolean,
            default: false
        },

        wishlist: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

gameListSchema.index(
    { user: 1, gameId: 1 },
    { unique: true }
);

module.exports = mongoose.model("GameList", gameListSchema);