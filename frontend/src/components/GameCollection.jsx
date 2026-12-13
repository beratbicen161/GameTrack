import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Gamepad2,
    Bookmark,
    Search,
    ChevronDown,
    Trash2,
    LoaderCircle,
    AlertCircle,
    RotateCcw,
    Compass
} from "lucide-react";

import api from "../services/api";
import { getGamesByIds } from "../services/gameService";
import GameCard from "./GameCard";

const collectionConfig = {
    played: {
        title: "Played Games",
        description: "Every game is part of your story.",
        icon: Gamepad2,
        endpoint: "/gamelists/played",
        emptyTitle: "No played games yet",
        emptyDescription:
            "Explore games and mark the ones you have played.",
        removeLabel: "Remove from Played"
    },

    wishlist: {
        title: "Wishlist",
        description: "Your next adventure starts here.",
        icon: Bookmark,
        endpoint: "/gamelists/wishlist",
        emptyTitle: "Your wishlist is empty",
        emptyDescription:
            "Discover new games and save them for later.",
        removeLabel: "Remove from Wishlist"
    }
};

function GameCollection({ type }) {
    const config = collectionConfig[type];
    const Icon = config.icon;

    const [collection, setCollection] = useState([]);
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("recent");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [retry, setRetry] = useState(0);

    const [removingId, setRemovingId] = useState(null);

    // Fetch user's collection
    useEffect(() => {
        const controller = new AbortController();

        const fetchCollection = async () => {
            try {
                setLoading(true);
                setError("");
                setActionError("");

                const response = await api.get(
                    config.endpoint,
                    { signal: controller.signal }
                );

                const records = response.data.games || [];

                const gameData = await getGamesByIds(
                    records.map((item) => item.gameId)
                );

                if (controller.signal.aborted) return;

                const gameMap = Object.fromEntries(
                    gameData.map((game) => [game.id, game])
                );

                const combinedCollection = records.map(
                    (item) => ({
                        ...item,
                        game: gameMap[item.gameId] || {
                            id: item.gameId,
                            name: `Game #${item.gameId}`,
                            background_image: null
                        }
                    })
                );

                setCollection(combinedCollection);

            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error.response?.data?.message ||
                    "Unable to load your collection."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchCollection();

        return () => controller.abort();

    }, [config.endpoint, retry]);

    // Remove game from current collection
    const removeGame = async (item) => {
        if (removingId !== null) return;

        const confirmed = window.confirm(
            `Remove ${item.game.name} from your ${type} list?`
        );

        if (!confirmed) return;

        try {
            setRemovingId(item.gameId);
            setActionError("");

            // Get latest status to preserve the other list
            const statusResponse = await api.get(
                `/gamelists/status/${item.gameId}`
            );

            const currentStatus = statusResponse.data;

            await api.put("/gamelists", {
                gameId: item.gameId,

                played:
                    type === "played"
                        ? false
                        : currentStatus.played,

                wishlist:
                    type === "wishlist"
                        ? false
                        : currentStatus.wishlist
            });

            setCollection((previous) =>
                previous.filter(
                    (game) => game.gameId !== item.gameId
                )
            );

        } catch (error) {
            setActionError(
                error.response?.data?.message ||
                "Unable to remove this game."
            );

        } finally {
            setRemovingId(null);
        }
    };

    // Search within collection
    const filteredCollection = collection.filter((item) =>
        item.game.name
            .toLowerCase()
            .includes(search.trim().toLowerCase())
    );

    // Sort collection
    const sortedCollection = [...filteredCollection].sort(
        (a, b) => {
            switch (sort) {
                case "name-asc":
                    return a.game.name.localeCompare(
                        b.game.name
                    );

                case "name-desc":
                    return b.game.name.localeCompare(
                        a.game.name
                    );

                case "rating":
                    return (
                        (b.game.rating || 0) -
                        (a.game.rating || 0)
                    );

                case "oldest":
                    return (
                        new Date(a.updatedAt) -
                        new Date(b.updatedAt)
                    );

                case "recent":
                default:
                    return (
                        new Date(b.updatedAt) -
                        new Date(a.updatedAt)
                    );
            }
        }
    );

    return (
        <div className="mx-auto min-h-[70vh] max-w-7xl px-6 py-12 lg:px-10">

            {/* Page Header */}
            <section className="rounded-2xl border border-ocean-border bg-linear-to-br from-ocean-surface to-ocean-bg p-6 sm:p-10">

                <div className="flex flex-wrap items-center gap-6">

                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-ocean-accent/30 bg-ocean-accent/10">

                        <Icon
                            size={38}
                            className="text-ocean-accent"
                        />

                    </div>

                    <div className="flex-1">

                        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-ocean-accent">
                            Your Collection
                        </p>

                        <h1 className="font-heading text-3xl font-bold sm:text-5xl">
                            {config.title}
                        </h1>

                        <p className="mt-3 text-sm text-ocean-muted">
                            {config.description}
                        </p>

                    </div>

                    {!loading && !error && (

                        <div className="rounded-xl border border-ocean-border bg-ocean-bg px-6 py-4 text-center">

                            <p className="font-heading text-3xl font-bold text-ocean-accent">
                                {collection.length}
                            </p>

                            <p className="mt-1 text-xs text-ocean-muted">
                                Total Games
                            </p>

                        </div>

                    )}

                </div>

            </section>

            {/* Collection Navigation */}
            <div className="mt-8 flex flex-wrap gap-3">

                <Link
                    to="/played"
                    className={`flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors ${
                        type === "played"
                            ? "border-ocean-accent bg-ocean-accent text-ocean-bg"
                            : "border-ocean-border bg-ocean-surface text-ocean-muted hover:text-ocean-accent"
                    }`}
                >
                    <Gamepad2 size={18} />
                    Played
                </Link>

                <Link
                    to="/wishlist"
                    className={`flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors ${
                        type === "wishlist"
                            ? "border-ocean-accent bg-ocean-accent text-ocean-bg"
                            : "border-ocean-border bg-ocean-surface text-ocean-muted hover:text-ocean-accent"
                    }`}
                >
                    <Bookmark size={18} />
                    Wishlist
                </Link>

            </div>

            {/* Search and Sort */}
            {!loading && !error && collection.length > 0 && (

                <section className="mt-8 flex flex-col gap-4 rounded-xl border border-ocean-border bg-ocean-surface p-4 sm:flex-row">

                    <div className="relative flex-1">

                        <Search
                            size={19}
                            className="absolute top-1/2 left-4 -translate-y-1/2 text-ocean-muted"
                        />

                        <input
                            type="text"
                            aria-label="Search your collection"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search your collection..."
                            className="w-full rounded-lg border border-ocean-border bg-ocean-bg py-3 pr-4 pl-12 text-sm outline-none focus:border-ocean-accent"
                        />

                    </div>

                    <div className="relative sm:w-56">

                        <select
                            aria-label="Sort games"
                            value={sort}
                            onChange={(event) =>
                                setSort(event.target.value)
                            }
                            className="w-full appearance-none rounded-lg border border-ocean-border bg-ocean-bg px-4 py-3 pr-10 text-sm outline-none focus:border-ocean-accent"
                        >

                            <option value="recent">
                                Recently Updated
                            </option>

                            <option value="oldest">
                                Oldest Updated
                            </option>

                            <option value="name-asc">
                                Name: A–Z
                            </option>

                            <option value="name-desc">
                                Name: Z–A
                            </option>

                            <option value="rating">
                                Highest RAWG Rating
                            </option>

                        </select>

                        <ChevronDown
                            size={17}
                            className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ocean-muted"
                        />

                    </div>

                </section>

            )}

            {actionError && (

                <div
                    role="alert"
                    className="mt-6 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-400"
                >
                    {actionError}
                </div>

            )}

            {/* Collection Content */}
            <section className="mt-8">

                {loading ? (

                    <div className="flex min-h-72 flex-col items-center justify-center gap-4">

                        <LoaderCircle
                            size={42}
                            className="animate-spin text-ocean-accent"
                        />

                        <p className="text-sm text-ocean-muted">
                            Loading your collection...
                        </p>

                    </div>

                ) : error ? (

                    <div className="rounded-2xl border border-ocean-border bg-ocean-surface p-10 text-center">

                        <AlertCircle
                            size={42}
                            className="mx-auto mb-5 text-red-400"
                        />

                        <h2 className="font-heading text-xl font-bold">
                            Something went wrong
                        </h2>

                        <p className="mt-3 text-sm text-ocean-muted">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                setRetry((value) => value + 1)
                            }
                            className="mx-auto mt-6 flex items-center gap-2 rounded-xl bg-ocean-accent px-5 py-3 text-sm font-semibold text-ocean-bg"
                        >
                            <RotateCcw size={17} />
                            Try Again
                        </button>

                    </div>

                ) : collection.length === 0 ? (

                    <div className="rounded-2xl border border-dashed border-ocean-border bg-ocean-surface/40 px-6 py-16 text-center">

                        <Icon
                            size={52}
                            className="mx-auto mb-6 text-ocean-muted"
                        />

                        <h2 className="font-heading text-2xl font-bold">
                            {config.emptyTitle}
                        </h2>

                        <p className="mt-3 text-sm text-ocean-muted">
                            {config.emptyDescription}
                        </p>

                        <Link
                            to="/discover"
                            className="mx-auto mt-7 inline-flex items-center gap-2 rounded-xl bg-ocean-accent px-6 py-3 text-sm font-semibold text-ocean-bg hover:bg-ocean-hover"
                        >
                            <Compass size={19} />
                            Discover Games
                        </Link>

                    </div>

                ) : sortedCollection.length === 0 ? (

                    <div className="rounded-2xl border border-dashed border-ocean-border p-12 text-center">

                        <Search
                            size={38}
                            className="mx-auto mb-4 text-ocean-muted"
                        />

                        <h2 className="font-heading text-xl font-bold">
                            No matching games
                        </h2>

                        <p className="mt-3 text-sm text-ocean-muted">
                            Try searching with a different game name.
                        </p>

                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            className="mt-5 text-sm font-semibold text-ocean-accent"
                        >
                            Clear Search
                        </button>

                    </div>

                ) : (

                    <>

                        <p className="mb-6 text-sm text-ocean-muted">
                            Showing {sortedCollection.length} of{" "}
                            {collection.length} games
                        </p>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                            {sortedCollection.map((item) => (

                                <div
                                    key={item.gameId}
                                    className="flex flex-col gap-3"
                                >

                                    <GameCard game={item.game} />

                                    <button
                                        type="button"
                                        disabled={removingId !== null}
                                        onClick={() => removeGame(item)}
                                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-ocean-border bg-ocean-surface px-3 py-3 text-xs font-medium text-ocean-muted transition-colors hover:border-red-400/40 hover:text-red-400 disabled:opacity-50"
                                    >

                                        {removingId === item.gameId ? (

                                            <LoaderCircle
                                                size={16}
                                                className="animate-spin"
                                            />

                                        ) : (

                                            <Trash2 size={16} />

                                        )}

                                        {removingId === item.gameId
                                            ? "Removing..."
                                            : config.removeLabel}

                                    </button>

                                </div>

                            ))}

                        </div>

                    </>

                )}

            </section>

        </div>
    );
}

export default GameCollection;