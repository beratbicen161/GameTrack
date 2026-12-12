const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            minlength: 3,
            maxlength: 30
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        bio: {
            type: String,
            default: "",
            maxlength: 300
        },

        favorites: {
            type: [Number],
            default: [],
            validate: {
                validator: function (games) {
                    return games.length <= 4;
                },
                message: "You can select up to 4 favorite games."
            }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);