const rawgAPI = require("../config/rawg");

// Allowed sorting options
const allowedOrderings = [
    "name",
    "-name",
    "released",
    "-released",
    "added",
    "-added",
    "rating",
    "-rating",
    "metacritic",
    "-metacritic"
];

// Validate date format and calendar date
const isValidDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
};

// Build and validate RAWG query parameters
const buildGameParams = (query, requireSearch = false) => {
    const {
        page = "1",
        page_size = "20",
        ordering,
        genres,
        platforms,
        dates,
        query: search
    } = query;

    // Validate page
    if (
        typeof page !== "string" ||
        !/^\d+$/.test(page) ||
        !Number.isSafeInteger(Number(page)) ||
        Number(page) < 1
    ) {
        return {
            error: "Invalid page number."
        };
    }

    // Validate page size
    if (
        typeof page_size !== "string" ||
        !/^\d+$/.test(page_size) ||
        Number(page_size) < 1 ||
        Number(page_size) > 40
    ) {
        return {
            error: "Page size must be between 1 and 40."
        };
    }

    const params = {
        page: Number(page),
        page_size: Number(page_size)
    };

    // Search validation
    if (search !== undefined || requireSearch) {
        if (
            typeof search !== "string" ||
            !search.trim() ||
            search.trim().length > 100
        ) {
            return {
                error: "Please enter a valid game name."
            };
        }

        params.search = search.trim();
    }

    // Sorting validation
    if (ordering !== undefined) {
        if (
            typeof ordering !== "string" ||
            !allowedOrderings.includes(ordering)
        ) {
            return {
                error: "Invalid sorting option."
            };
        }

        params.ordering = ordering;

    } else if (!params.search) {
        params.ordering = "-added";
    }

    // Genre validation
    if (genres !== undefined) {
        if (
            typeof genres !== "string" ||
            genres.length > 200 ||
            !/^[a-z0-9-]+(,[a-z0-9-]+)*$/.test(genres)
        ) {
            return {
                error: "Invalid genre filter."
            };
        }

        params.genres = genres;
    }

    // Platform validation
    if (platforms !== undefined) {
        if (
            typeof platforms !== "string" ||
            platforms.length > 200 ||
            !/^[1-9]\d*(,[1-9]\d*)*$/.test(platforms)
        ) {
            return {
                error: "Invalid platform filter."
            };
        }

        const platformIds = platforms.split(",");

        if (
            platformIds.some(
                (id) => !Number.isSafeInteger(Number(id))
            )
        ) {
            return {
                error: "Invalid platform ID."
            };
        }

        params.platforms = platforms;
    }

    // Date range validation
    if (dates !== undefined) {
        if (typeof dates !== "string") {
            return {
                error: "Invalid date range."
            };
        }

        const dateRange = dates.split(",");

        if (
            dateRange.length !== 2 ||
            !isValidDate(dateRange[0]) ||
            !isValidDate(dateRange[1]) ||
            dateRange[0] > dateRange[1]
        ) {
            return {
                error: "Invalid date range."
            };
        }

        params.dates = dates;
    }

    return { params };
};

// Shared game listing function
const fetchGames = async (
    req,
    res,
    requireSearch = false
) => {
    try {
        const { params, error } = buildGameParams(
            req.query,
            requireSearch
        );

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        const response = await rawgAPI.get("/games", {
            params
        });

        const {
            count,
            results,
            next,
            previous
        } = response.data;

        res.status(200).json({
            count,
            page: params.page,
            pageSize: params.page_size,
            totalPages: Math.ceil(
                count / params.page_size
            ),
            hasNextPage: Boolean(next),
            hasPreviousPage: Boolean(previous),
            results
        });

    } catch (error) {
        console.error(
            "RAWG games error:",
            error.response?.status || error.code || error.name
        );

        if (error.response?.status === 429) {
            return res.status(429).json({
                message: "Too many requests. Please try again later."
            });
        }

        res.status(502).json({
            message: requireSearch
                ? "Failed to search games."
                : "Failed to fetch games."
        });
    }
};

// Get games with optional filters
const getGames = async (req, res) => {
    return fetchGames(req, res);
};

// Search games with optional filters
const searchGames = async (req, res) => {
    return fetchGames(req, res, true);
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