const axios = require("axios");

const rawgAPI = axios.create({
    baseURL: "https://api.rawg.io/api",
    timeout: 10000,
    params: {
        key: process.env.RAWG_API_KEY
    }
});

module.exports = rawgAPI;