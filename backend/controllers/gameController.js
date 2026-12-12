const rawgAPI = require("../config/rawg");

// Get popular games
const getGames = async (req, res) => {
    try {
        const response = await rawgAPI.get("/games", {
            params: {
                page: 1,
                page_size: 20,
                ordering: "-added"
            }
        });

        res.status(200).json({
            count: response.data.count,
            results: response.data.results
        });

    } catch (error) {
        console.error("RAWG Error Name:", error.name);
        console.error("RAWG Error Message:", error.message);
        console.error("RAWG Error Code:", error.code);
        console.error("RAWG Error Status:", error.response?.status);

        res.status(502).json({
            message: "Failed to fetch games."
        });
    }
};

// Search games
const searchGames = async (req, res) => {
    try {
        const { query } = req.query;

        if (
            typeof query !== "string" ||
            !query.trim() ||
            query.trim().length > 100
        ) {
            return res.status(400).json({
                message: "Please enter a valid game name."
            });
        }

        const response = await rawgAPI.get("/games", {
            params: {
                search: query.trim(),
                page: 1,
                page_size: 20
            }
        });

        res.status(200).json({
            count: response.data.count,
            results: response.data.results
        });

    } catch (error) {
        console.error(
            "RAWG search error:",
            error.response?.status || error.code
        );

        res.status(502).json({
            message: "Failed to search games."
        });
    }
};

// Get game details
const getGameDetails = async (req, res) => {
    try {
        const { id } = req.params;

        if (
            !/^\d+$/.test(id) ||
            !Number.isSafeInteger(Number(id)) ||
            Number(id) <= 0
        ) {
            return res.status(400).json({
                message: "Invalid game ID."
            });
        }

        const response = await rawgAPI.get(`/games/${id}`);

        res.status(200).json(response.data);

    } catch (error) {
        if (error.response?.status === 404) {
            return res.status(404).json({
                message: "Game not found."
            });
        }

        console.error(
            "RAWG game details error:",
            error.response?.status || error.code
        );

        res.status(502).json({
            message: "Failed to fetch game details."
        });
    }
};

module.exports = {
    getGames,
    searchGames,
    getGameDetails
};