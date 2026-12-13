import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Users,
    Star,
    Search,
    ChevronDown,
    Gamepad2,
    UserRound,
    MessageSquare,
    CalendarDays,
    LoaderCircle,
    AlertCircle,
    RotateCcw,
    ArrowUpRight
} from "lucide-react";

import api from "../services/api";
import { getGamesByIds } from "../services/gameService";

function CommunityReviewCard({ review, game }) {
    const username = review.user?.username;

    const date = new Date(
        review.createdAt
    ).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });

    return (
        <article className="overflow-hidden rounded-2xl border border-ocean-border bg-ocean-surface transition-colors hover:border-ocean-accent/30">

            {/* User Information */}

            <div className="flex items-center gap-3 border-b border-ocean-border p-5">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ocean-accent/20 bg-ocean-accent/10">

                    <UserRound
                        size={22}
                        className="text-ocean-accent"
                    />

                </div>

                <div className="min-w-0 flex-1">

                    {username ? (

                        <Link
                            to={`/profile/${encodeURIComponent(username)}`}
                            className="wrap-break-word text-sm font-semibold hover:text-ocean-accent"
                        >
                            {username}
                        </Link>

                    ) : (

                        <span className="text-sm font-semibold">
                            Deleted User
                        </span>

                    )}

                    <p className="mt-1 text-xs text-ocean-muted">
                        Rated a game
                    </p>

                </div>

                <div className="flex items-center gap-2 text-xs text-ocean-muted">

                    <CalendarDays size={14} />

                    {date}

                </div>

            </div>

            {/* Game Information */}

            <div className="flex flex-col gap-5 p-5 sm:flex-row">

                <Link
                    to={`/games/${review.gameId}`}
                    className="group relative flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ocean-bg sm:h-36 sm:w-52"
                >

                    {game?.background_image ? (

                        <img
                            src={game.background_image}
                            alt={game.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />

                    ) : (

                        <Gamepad2
                            size={35}
                            className="text-ocean-muted"
                        />

                    )}

                    <div className="absolute top-2 right-2 rounded-lg bg-black/70 p-2 text-white">

                        <ArrowUpRight size={16} />

                    </div>

                </Link>

                <div className="min-w-0 flex-1">

                    <Link
                        to={`/games/${review.gameId}`}
                        className="wrap-break-word font-heading text-xl font-bold hover:text-ocean-accent"
                    >

                        {game?.name || `Game #${review.gameId}`}

                    </Link>

                    <div
                        className="mt-3 flex flex-wrap items-center gap-2"
                        aria-label={`${review.rating} out of 5 stars`}
                    >

                        <div className="flex gap-1">

                            {[1, 2, 3, 4, 5].map((value) => (

                                <Star
                                    key={value}
                                    size={18}
                                    className={
                                        value <= review.rating
                                            ? "fill-ocean-accent text-ocean-accent"
                                            : "text-ocean-muted/30"
                                    }
                                />

                            ))}

                        </div>

                        <span className="text-xs font-semibold text-ocean-accent">
                            {review.rating}/5
                        </span>

                    </div>

                    <p className="mt-4 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-ocean-muted">

                        {review.review ||
                            "Rated without a written review."}

                    </p>

                </div>

            </div>

        </article>
    );
}

function Community() {
    const [reviews, setReviews] = useState([]);
    const [games, setGames] = useState({});

    const [search, setSearch] = useState("");
    const [ratingFilter, setRatingFilter] = useState("all");
    const [sort, setSort] = useState("recent");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    // Fetch community reviews

    useEffect(() => {
        const controller = new AbortController();

        const fetchCommunity = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    "/users/community/reviews",
                    {
                        signal: controller.signal
                    }
                );

                const reviewData = response.data.reviews || [];

                const gameIds = reviewData.map(
                    (review) => review.gameId
                );

                const gameData = await getGamesByIds(gameIds);

                if (controller.signal.aborted) return;

                setGames(
                    Object.fromEntries(
                        gameData.map((game) => [game.id, game])
                    )
                );

                setReviews(reviewData);

            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error.response?.data?.message ||
                    "Unable to load community reviews."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchCommunity();

        return () => controller.abort();

    }, [retry]);

    // Filter reviews

    const filteredReviews = reviews.filter((review) => {
        const query = search.trim().toLowerCase();

        const gameName =
            games[review.gameId]?.name || "";

        const username =
            review.user?.username || "";

        const reviewText =
            review.review || "";

        const matchesSearch =
            gameName.toLowerCase().includes(query) ||
            username.toLowerCase().includes(query) ||
            reviewText.toLowerCase().includes(query);

        const matchesRating =
            ratingFilter === "all" ||
            review.rating === Number(ratingFilter);

        return matchesSearch && matchesRating;
    });

    // Sort reviews

    const sortedReviews = [...filteredReviews].sort(
        (a, b) => {
            const dateDifference =
                new Date(b.createdAt) -
                new Date(a.createdAt);

            switch (sort) {
                case "highest":
                    return (
                        b.rating - a.rating ||
                        dateDifference
                    );

                case "lowest":
                    return (
                        a.rating - b.rating ||
                        dateDifference
                    );

                case "oldest":
                    return -dateDifference;

                case "recent":
                default:
                    return dateDifference;
            }
        }
    );

    const averageRating = reviews.length > 0
        ? (
            reviews.reduce(
                (sum, review) => sum + review.rating,
                0
            ) / reviews.length
        ).toFixed(1)
        : "—";

    const uniqueUsers = new Set(
        reviews
            .map((review) => review.user?._id)
            .filter(Boolean)
    ).size;

    const resetFilters = () => {
        setSearch("");
        setRatingFilter("all");
        setSort("recent");
    };

    return (
        <div className="mx-auto min-h-[70vh] max-w-7xl px-6 py-12 lg:px-10">

            {/* Community Header */}

            <section className="rounded-2xl border border-ocean-border bg-linear-to-br from-ocean-surface to-ocean-bg p-6 sm:p-10">

                <div className="flex flex-wrap items-center gap-6">

                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-ocean-accent/30 bg-ocean-accent/10">

                        <Users
                            size={38}
                            className="text-ocean-accent"
                        />

                    </div>

                    <div className="flex-1">

                        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-ocean-accent">
                            Beyond the Game
                        </p>

                        <h1 className="font-heading text-3xl font-bold sm:text-5xl">
                            Community
                        </h1>

                        <p className="mt-3 text-sm leading-relaxed text-ocean-muted">

                            Discover what other players are playing,
                            rating and talking about.

                        </p>

                    </div>

                    <Link
                        to="/discover"
                        className="flex items-center gap-2 rounded-xl bg-ocean-accent px-5 py-3 text-sm font-semibold text-ocean-bg hover:bg-ocean-hover"
                    >

                        <Gamepad2 size={18} />

                        Explore Games

                    </Link>

                </div>

            </section>

            {/* Feed Statistics */}

            {!loading && !error && (

                <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

                    <div className="rounded-xl border border-ocean-border bg-ocean-surface p-5">

                        <MessageSquare
                            size={23}
                            className="mb-4 text-ocean-accent"
                        />

                        <p className="font-heading text-3xl font-bold">
                            {reviews.length}
                        </p>

                        <p className="mt-2 text-sm text-ocean-muted">
                            Recent Ratings & Reviews
                        </p>

                    </div>

                    <div className="rounded-xl border border-ocean-border bg-ocean-surface p-5">

                        <Users
                            size={23}
                            className="mb-4 text-ocean-accent"
                        />

                        <p className="font-heading text-3xl font-bold">
                            {uniqueUsers}
                        </p>

                        <p className="mt-2 text-sm text-ocean-muted">
                            Recent Contributors
                        </p>

                    </div>

                    <div className="rounded-xl border border-ocean-border bg-ocean-surface p-5">

                        <Star
                            size={23}
                            className="mb-4 text-ocean-accent"
                        />

                        <p className="font-heading text-3xl font-bold">
                            {averageRating}
                        </p>

                        <p className="mt-2 text-sm text-ocean-muted">
                            Recent Average Rating
                        </p>

                    </div>

                </section>

            )}

            {/* Search and Filters */}

            {!loading && !error && reviews.length > 0 && (

                <section className="mt-8 flex flex-col gap-4 rounded-xl border border-ocean-border bg-ocean-surface p-4 lg:flex-row">

                    <div className="relative flex-1">

                        <Search
                            size={19}
                            className="absolute top-1/2 left-4 -translate-y-1/2 text-ocean-muted"
                        />

                        <input
                            type="text"
                            aria-label="Search reviews"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search games, users or reviews..."
                            className="w-full rounded-lg border border-ocean-border bg-ocean-bg py-3 pr-4 pl-12 text-sm outline-none focus:border-ocean-accent"
                        />

                    </div>

                    <div className="relative lg:w-44">

                        <select
                            aria-label="Filter by rating"
                            value={ratingFilter}
                            onChange={(event) =>
                                setRatingFilter(event.target.value)
                            }
                            className="w-full appearance-none rounded-lg border border-ocean-border bg-ocean-bg px-4 py-3 pr-10 text-sm outline-none focus:border-ocean-accent"
                        >

                            <option value="all">All Ratings</option>
                            <option value="5">5 Stars</option>
                            <option value="4">4 Stars</option>
                            <option value="3">3 Stars</option>
                            <option value="2">2 Stars</option>
                            <option value="1">1 Star</option>

                        </select>

                        <ChevronDown
                            size={17}
                            className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ocean-muted"
                        />

                    </div>

                    <div className="relative lg:w-48">

                        <select
                            aria-label="Sort reviews"
                            value={sort}
                            onChange={(event) =>
                                setSort(event.target.value)
                            }
                            className="w-full appearance-none rounded-lg border border-ocean-border bg-ocean-bg px-4 py-3 pr-10 text-sm outline-none focus:border-ocean-accent"
                        >

                            <option value="recent">Most Recent</option>
                            <option value="oldest">Oldest First</option>
                            <option value="highest">Highest Rated</option>
                            <option value="lowest">Lowest Rated</option>

                        </select>

                        <ChevronDown
                            size={17}
                            className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ocean-muted"
                        />

                    </div>

                    <button
                        type="button"
                        onClick={resetFilters}
                        className="flex items-center justify-center gap-2 rounded-lg border border-ocean-border px-4 py-3 text-sm text-ocean-muted hover:text-ocean-accent"
                    >

                        <RotateCcw size={16} />

                        Reset

                    </button>

                </section>

            )}

            {/* Community Feed */}

            <section className="mt-10">

                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                    <div>

                        <h2 className="font-heading text-2xl font-bold">
                            Recent Activity
                        </h2>

                        <p className="mt-2 text-sm text-ocean-muted">
                            The latest ratings and reviews from the community.
                        </p>

                    </div>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={() =>
                            setRetry((value) => value + 1)
                        }
                        className="flex items-center gap-2 rounded-lg border border-ocean-border bg-ocean-surface px-4 py-2.5 text-sm text-ocean-muted hover:text-ocean-accent disabled:opacity-50"
                    >

                        <RotateCcw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />

                        Refresh

                    </button>

                </div>

                {loading ? (

                    <div className="flex min-h-72 flex-col items-center justify-center gap-4">

                        <LoaderCircle
                            size={42}
                            className="animate-spin text-ocean-accent"
                        />

                        <p className="text-sm text-ocean-muted">
                            Loading community activity...
                        </p>

                    </div>

                ) : error ? (

                    <div className="rounded-2xl border border-ocean-border bg-ocean-surface p-10 text-center">

                        <AlertCircle
                            size={42}
                            className="mx-auto mb-5 text-red-400"
                        />

                        <h3 className="font-heading text-xl font-bold">
                            Something went wrong
                        </h3>

                        <p className="mt-3 text-sm text-ocean-muted">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                setRetry((value) => value + 1)
                            }
                            className="mt-6 rounded-xl bg-ocean-accent px-6 py-3 text-sm font-semibold text-ocean-bg"
                        >
                            Try Again
                        </button>

                    </div>

                ) : reviews.length === 0 ? (

                    <div className="rounded-2xl border border-dashed border-ocean-border bg-ocean-surface/40 px-6 py-16 text-center">

                        <MessageSquare
                            size={48}
                            className="mx-auto mb-5 text-ocean-muted"
                        />

                        <h3 className="font-heading text-2xl font-bold">
                            No reviews yet
                        </h3>

                        <p className="mt-3 text-sm text-ocean-muted">
                            Be the first to share your gaming experience.
                        </p>

                        <Link
                            to="/discover"
                            className="mt-7 inline-flex rounded-xl bg-ocean-accent px-6 py-3 text-sm font-semibold text-ocean-bg"
                        >
                            Discover Games
                        </Link>

                    </div>

                ) : sortedReviews.length === 0 ? (

                    <div className="rounded-2xl border border-dashed border-ocean-border p-12 text-center">

                        <Search
                            size={38}
                            className="mx-auto mb-4 text-ocean-muted"
                        />

                        <h3 className="font-heading text-xl font-bold">
                            No matching reviews
                        </h3>

                        <p className="mt-3 text-sm text-ocean-muted">
                            Try changing your search or filters.
                        </p>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-5 text-sm font-semibold text-ocean-accent"
                        >
                            Clear Filters
                        </button>

                    </div>

                ) : (

                    <>

                        <p className="mb-5 text-sm text-ocean-muted">

                            Showing {sortedReviews.length} of{" "}
                            {reviews.length} recent ratings and reviews

                        </p>

                        <div className="space-y-5">

                            {sortedReviews.map((review) => (

                                <CommunityReviewCard
                                    key={review._id}
                                    review={review}
                                    game={games[review.gameId]}
                                />

                            ))}

                        </div>

                    </>

                )}

            </section>

        </div>
    );
}

export default Community;