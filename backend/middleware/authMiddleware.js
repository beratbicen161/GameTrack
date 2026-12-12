const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    // Check authorization header
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Not authorized, no token."
        });
    }

    const token = authHeader.split(" ")[1];

    let decoded;

    // Verify JWT
    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }

    // Validate user ID
    if (!mongoose.isObjectIdOrHexString(decoded.userId)) {
        return res.status(401).json({
            message: "Invalid token."
        });
    }

    try {
        // Find authenticated user
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                message: "User not found."
            });
        }

        // Attach user to request
        req.user = user;

        // Continue to controller
        next();

    } catch (error) {
        console.error("Authentication failed:", error.name);

        return res.status(500).json({
            message: "Server error."
        });
    }
};

module.exports = { protect };