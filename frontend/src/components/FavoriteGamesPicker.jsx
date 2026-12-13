import { useEffect, useState } from "react";

import {
    Search,
    Star,
    X,
    Plus,
    Gamepad2,
    LoaderCircle,
    Check
} from "lucide-react";

import api from "../services/api";

function FavoriteGamesPicker({ favorites, onChange, disabled }) {
    const [search, setSearch] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        const query = search.trim();

        if (query.length < 2) {
            return () => controller.abort();
        }

        const timer = setTimeout(async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/games/search", {
                    params: {
                        query,
                        page_size: 8
                    },
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setResults(response.data.results || []);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to search games."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }, 400);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [search]);

    const addFavorite = (game) => {
        if (
            disabled ||
            favorites.length >= 4 ||
            favorites.some((item) => item.id === game.id)
        ) return;

        onChange([...favorites, game]);

        setSearch("");
        setResults([]);
        setLoading(false);
        setError("");
    };

    const removeFavorite = (id) => {
        if (disabled) return;

        onChange(
            favorites.filter((game) => game.id !== id)
        );
    };

    return (
        <section>

            <div className="mb-5 flex items-center justify-between">

                <div className="flex items-center gap-3">

                    <Star className="text-ocean-accent" size={22} />

                    <h2 className="font-heading text-xl font-bold">
                        Favorite Games
                    </h2>

                </div>

                <span className="text-sm text-ocean-muted">
                    {favorites.length}/4
                </span>

            </div>

            <p className="mb-6 text-sm text-ocean-muted">
                Choose up to four games that define your gaming taste.
            </p>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                {Array.from({ length: 4 }, (_, index) => {
                    const game = favorites[index];

                    return game ? (

                        <div
                            key={game.id}
                            className="relative overflow-hidden rounded-xl border border-ocean-border bg-ocean-bg"
                        >

                            <div className="aspect-[4/3]">

                                {game.background_image ? (
                                    <img
                                        src={game.background_image}
                                        alt={game.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center">
                                        <Gamepad2 className="text-ocean-muted" />
                                    </div>
                                )}

                            </div>

                            <button
                                type="button"
                                disabled={disabled}
                                aria-label={`Remove ${game.name}`}
                                onClick={() => removeFavorite(game.id)}
                                className="absolute top-2 right-2 rounded-full bg-black/80 p-2 text-white hover:bg-red-500 disabled:opacity-50"
                            >
                                <X size={15} />
                            </button>

                            <p className="truncate p-3 text-xs font-semibold">
                                {game.name}
                            </p>

                        </div>

                    ) : (

                        <div
                            key={`empty-${index}`}
                            className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-ocean-border bg-ocean-bg text-ocean-muted"
                        >

                            <Plus size={25} />

                            <span className="text-xs">
                                Empty Slot
                            </span>

                        </div>

                    );
                })}

            </div>

            {favorites.length < 4 && (

                <div className="mt-6">

                    <div className="relative">

                        <Search
                            size={19}
                            className="absolute top-1/2 left-4 -translate-y-1/2 text-ocean-muted"
                        />

                        <input
                            type="text"
                            value={search}
                            disabled={disabled}
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setResults([]);
                                setError("");
                                setLoading(
                                    event.target.value.trim().length >= 2
                                );
                            }}
                            placeholder="Search for a favorite game..."
                            className="w-full rounded-xl border border-ocean-border bg-ocean-bg py-3.5 pr-4 pl-12 text-sm outline-none focus:border-ocean-accent"
                        />

                    </div>

                    {search.trim().length >= 2 && (

                        <div className="mt-3 overflow-hidden rounded-xl border border-ocean-border bg-ocean-bg">

                            {loading ? (

                                <div className="flex justify-center p-6">
                                    <LoaderCircle className="animate-spin text-ocean-accent" />
                                </div>

                            ) : error ? (

                                <p className="p-4 text-sm text-red-400">
                                    {error}
                                </p>

                            ) : results.length === 0 ? (

                                <p className="p-4 text-sm text-ocean-muted">
                                    No games found.
                                </p>

                            ) : (

                                results.map((game) => {
                                    const selected = favorites.some(
                                        (item) => item.id === game.id
                                    );

                                    return (
                                        <button
                                            key={game.id}
                                            type="button"
                                            disabled={disabled || selected}
                                            onClick={() => addFavorite(game)}
                                            className="flex w-full items-center gap-4 border-b border-ocean-border p-3 text-left last:border-b-0 hover:bg-ocean-surface disabled:opacity-50"
                                        >

                                            <div className="flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ocean-surface">

                                                {game.background_image ? (
                                                    <img
                                                        src={game.background_image}
                                                        alt=""
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <Gamepad2 size={20} />
                                                )}

                                            </div>

                                            <span className="flex-1 text-sm font-medium">
                                                {game.name}
                                            </span>

                                            {selected ? (
                                                <Check size={19} className="text-ocean-accent" />
                                            ) : (
                                                <Plus size={19} className="text-ocean-accent" />
                                            )}

                                        </button>
                                    );
                                })

                            )}

                        </div>

                    )}

                </div>

            )}

        </section>
    );
}

export default FavoriteGamesPicker;