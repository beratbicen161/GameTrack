import api from "./api";

const gameCache = new Map();

export async function getGameById(id) {
    const gameId = Number(id);

    if (gameCache.has(gameId)) {
        return gameCache.get(gameId);
    }

    const request = api
        .get(`/games/${gameId}`)
        .then((response) => response.data)
        .catch((error) => {
            gameCache.delete(gameId);
            throw error;
        });

    gameCache.set(gameId, request);

    return request;
}

export async function getGamesByIds(ids) {
    const uniqueIds = [...new Set(ids.map(Number))];
    const games = [];

    // Fetch games in small batches
    for (let i = 0; i < uniqueIds.length; i += 4) {
        const batch = uniqueIds.slice(i, i + 4);

        const results = await Promise.all(
            batch.map(async (id) => {
                try {
                    return await getGameById(id);
                } catch {
                    return {
                        id,
                        name: `Game #${id}`,
                        background_image: null,
                        unavailable: true
                    };
                }
            })
        );

        games.push(...results);
    }

    return games;
}