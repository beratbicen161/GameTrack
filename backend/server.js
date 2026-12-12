const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

require("dotenv").config();

// Models
const User = require("./models/User");
const Review = require("./models/Review");
const GameList = require("./models/GameList");

// Routes
const authRoutes = require("./routes/authRoutes");
const gameRoutes = require("./routes/gameRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const gameListRoutes = require("./routes/gameListRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/games", gameRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/gamelists", gameListRoutes);
app.use("/api/users", userRoutes);

// Main route
app.get("/", (req, res) => {
    res.json({
        message: "GameTrack API is running!"
    });
});

const PORT = process.env.PORT || 5000;

// Database connection
mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log("MongoDB connected successfully!");

        await Promise.all([
            User.init(),
            Review.init(),
            GameList.init()
        ]);

        console.log("All database models initialized!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error(
            "Database initialization failed:",
            error.message
        );
    });