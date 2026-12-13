import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
    ArrowLeft,
    Star,
    CalendarDays,
    Gamepad2,
    Bookmark,
    BookmarkCheck,
    CheckCircle2,
    LoaderCircle,
    AlertCircle,
    RotateCcw,
    MessageSquare,
    Pencil,
    Trash2,
    UserRound,
    LogIn
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const ratingLabels = [
    "Not rated",
    "Poor",
    "Fair",
    "Good",
    "Great",
    "Masterpiece"
];

function formatDate(value) {
    if (!value) return "TBA";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "TBA";

    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC"
    });
}

// Reusable star rating component
function StarRating({
    rating,
    onChange,
    disabled = false
}) {
    const [hoverRating, setHoverRating] = useState(0);

    const activeRating = hoverRating || rating;

    return (
        <div>

            <div
                className="flex flex-wrap items-center gap-2"
                onMouseLeave={() => setHoverRating(0)}
            >

                {[1, 2, 3, 4, 5].map((value) => (
                    <button
                        key={value}
                        type="button"
                        disabled={disabled}
                        aria-label={`Rate ${value} out of 5`}
                        aria-pressed={rating === value}
                        onMouseEnter={() => {
                            if (!disabled) {
                                setHoverRating(value);
                            }
                        }}
                        onClick={() => onChange(value)}
                        className="rounded-md p-1 transition-transform hover:scale-110 disabled:cursor-not-allowed"
                    >

                        <Star
                            size={32}
                            className={`transition-colors ${
                                value <= activeRating
                                    ? "fill-ocean-accent text-ocean-accent"
                                    : "text-ocean-muted/40"
                            }`}
                        />

                    </button>
                ))}

            </div>

            <p className="mt-3 text-sm font-medium text-ocean-accent">
                {ratingLabels[activeRating]}
            </p>

        </div>
    );
}

// Game information component
function InfoItem({ label, value }) {
    return (
        <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ocean-muted">
                {label}
            </p>

            <p className="text-sm leading-relaxed text-ocean-text">
                {value || "Unknown"}
            </p>
        </div>
    );
}

// Community review card
function ReviewCard({ item, currentUserId }) {
    const username = item.user?.username;

    const isOwnReview =
        String(item.user?._id) === String(currentUserId) &&
        Boolean(currentUserId);

    return (
        <article className="rounded-xl border border-ocean-border bg-ocean-surface p-5 sm:p-6">

            <div className="flex flex-wrap items-start justify-between gap-4">

                <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-ocean-accent/20 bg-ocean-accent/10 text-ocean-accent">

                        <UserRound size={21} />

                    </div>

                    <div>

                        {username ? (
                            <Link
                                to={`/profile/${encodeURIComponent(username)}`}
                                className="font-semibold transition-colors hover:text-ocean-accent"
                            >
                                {username}
                            </Link>
                        ) : (
                            <span className="font-semibold">
                                Deleted User
                            </span>
                        )}

                        {isOwnReview && (
                            <span className="ml-2 rounded bg-ocean-accent/10 px-2 py-1 text-xs text-ocean-accent">
                                You
                            </span>
                        )}

                        <p className="mt-1 text-xs text-ocean-muted">
                            {formatDate(item.createdAt)}
                        </p>

                    </div>

                </div>

                <div className="flex items-center gap-1">

                    {[1, 2, 3, 4, 5].map((value) => (
                        <Star
                            key={value}
                            size={16}
                            className={
                                value <= item.rating
                                    ? "fill-ocean-accent text-ocean-accent"
                                    : "text-ocean-muted/30"
                            }
                        />
                    ))}

                </div>

            </div>

            {item.review ? (
                <p className="mt-5 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-ocean-text/90">
                    {item.review}
                </p>
            ) : (
                <p className="mt-5 text-sm italic text-ocean-muted">
                    Rated this game without a written review.
                </p>
            )}

        </article>
    );
}

function GameDetailsContent({ id }) {
    const { user, isAuthenticated, loading: authLoading } =
        useAuth();

    const currentUserId = user?.id || user?._id;

    const [game, setGame] = useState(null);
    const [reviews, setReviews] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [reviewsError, setReviewsError] = useState("");
    const [reviewsRetry, setReviewsRetry] = useState(0);

    const [played, setPlayed] = useState(false);
    const [wishlist, setWishlist] = useState(false);

    const [statusLoading, setStatusLoading] = useState(true);
    const [statusSaving, setStatusSaving] = useState(false);
    const [statusError, setStatusError] = useState("");
    const [statusRetry, setStatusRetry] = useState(0);

    const [myReview, setMyReview] = useState(null);
    const [rating, setRating] = useState(0);
    const [reviewText, setReviewText] = useState("");

    const [myReviewLoading, setMyReviewLoading] = useState(true);
    const [myReviewError, setMyReviewError] = useState("");
    const [myReviewRetry, setMyReviewRetry] = useState(0);

    const [editing, setEditing] = useState(false);
    const [reviewSaving, setReviewSaving] = useState(false);
    const [reviewError, setReviewError] = useState("");
    const [reviewSuccess, setReviewSuccess] = useState("");

    // Fetch game details
    useEffect(() => {
        const controller = new AbortController();

        const fetchGame = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(`/games/${id}`, {
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setGame(response.data);
                }

            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error.response?.data?.message ||
                    "Unable to load game details."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchGame();

        return () => controller.abort();

    }, [id, retryCount]);

    // Fetch public community reviews
    useEffect(() => {
        const controller = new AbortController();

        const fetchReviews = async () => {
            try {
                setReviewsLoading(true);
                setReviewsError("");

                const response = await api.get(
                    `/reviews/game/${id}`,
                    { signal: controller.signal }
                );

                if (!controller.signal.aborted) {
                    setReviews(response.data.reviews || []);
                }

            } catch (error) {
                if (controller.signal.aborted) return;

                setReviewsError(
                    error.response?.data?.message ||
                    "Unable to load community reviews."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setReviewsLoading(false);
                }
            }
        };

        fetchReviews();

        return () => controller.abort();

    }, [id, reviewsRetry]);

    // Fetch user's played and wishlist status
    useEffect(() => {
        if (authLoading || !isAuthenticated) return;

        const controller = new AbortController();

        const fetchStatus = async () => {
            try {
                setStatusLoading(true);
                setStatusError("");

                const response = await api.get(
                    `/gamelists/status/${id}`,
                    { signal: controller.signal }
                );

                if (controller.signal.aborted) return;

                setPlayed(Boolean(response.data.played));
                setWishlist(Boolean(response.data.wishlist));

            } catch (error) {
                if (controller.signal.aborted) return;

                setStatusError(
                    error.response?.data?.message ||
                    "Unable to load your game status."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setStatusLoading(false);
                }
            }
        };

        fetchStatus();

        return () => controller.abort();

    }, [
        id,
        isAuthenticated,
        authLoading,
        currentUserId,
        statusRetry
    ]);

    // Fetch current user's existing review
    useEffect(() => {
        if (authLoading || !isAuthenticated) return;

        const controller = new AbortController();

        const fetchMyReview = async () => {
            try {
                setMyReviewLoading(true);
                setMyReviewError("");

                const response = await api.get("/reviews/me", {
                    signal: controller.signal
                });

                if (controller.signal.aborted) return;

                const existingReview = (
                    response.data.reviews || []
                ).find(
                    (item) => Number(item.gameId) === Number(id)
                );

                setMyReview(existingReview || null);
                setRating(existingReview?.rating || 0);
                setReviewText(existingReview?.review || "");
                setEditing(false);

            } catch (error) {
                if (controller.signal.aborted) return;

                setMyReviewError(
                    error.response?.data?.message ||
                    "Unable to load your review."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setMyReviewLoading(false);
                }
            }
        };

        fetchMyReview();

        return () => controller.abort();

    }, [
        id,
        isAuthenticated,
        authLoading,
        currentUserId,
        myReviewRetry
    ]);

    // Update played or wishlist
    const updateStatus = async (field) => {
        if (
            !isAuthenticated ||
            statusSaving ||
            statusLoading ||
            statusError
        ) return;

        const nextPlayed =
            field === "played" ? !played : played;

        const nextWishlist =
            field === "wishlist" ? !wishlist : wishlist;

        try {
            setStatusSaving(true);
            setStatusError("");

            const response = await api.put("/gamelists", {
                gameId: Number(id),
                played: nextPlayed,
                wishlist: nextWishlist
            });

            const updatedStatus =
                response.data.game || response.data;

            setPlayed(Boolean(updatedStatus.played));
            setWishlist(Boolean(updatedStatus.wishlist));

        } catch (error) {
            setStatusError(
                error.response?.data?.message ||
                "Unable to update your collection."
            );

        } finally {
            setStatusSaving(false);
        }
    };

    // Create or update review
    const saveReview = async (event) => {
        event.preventDefault();

        if (
            !isAuthenticated ||
            reviewSaving ||
            myReviewLoading ||
            myReviewError
        ) return;

        setReviewError("");
        setReviewSuccess("");

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            setReviewError("Please select a rating.");
            return;
        }

        if (reviewText.trim().length > 2000) {
            setReviewError("Review cannot exceed 2000 characters.");
            return;
        }

        try {
            setReviewSaving(true);

            const payload = {
                rating,
                review: reviewText.trim()
            };

            let response;

            if (myReview) {
                response = await api.put(
                    `/reviews/${myReview._id}`,
                    payload
                );
            } else {
                response = await api.post("/reviews", {
                    gameId: Number(id),
                    ...payload
                });
            }

            const savedReview = response.data.review;

            setMyReview(savedReview);
            setRating(savedReview.rating);
            setReviewText(savedReview.review || "");
            setEditing(false);

            setReviewSuccess(
                myReview
                    ? "Your review has been updated."
                    : "Your review has been published."
            );

            // Refresh public reviews
            setReviewsRetry((previous) => previous + 1);

        } catch (error) {
            setReviewError(
                error.response?.data?.message ||
                "Unable to save your review."
            );

        } finally {
            setReviewSaving(false);
        }
    };

    // Delete review
    const deleteReview = async () => {
        if (!myReview || reviewSaving || !isAuthenticated) {
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete your review?"
        );

        if (!confirmed) return;

        try {
            setReviewSaving(true);
            setReviewError("");
            setReviewSuccess("");

            await api.delete(`/reviews/${myReview._id}`);

            setMyReview(null);
            setRating(0);
            setReviewText("");
            setEditing(false);

            setReviewSuccess(
                "Your review has been deleted."
            );

            setReviewsRetry((previous) => previous + 1);

        } catch (error) {
            setReviewError(
                error.response?.data?.message ||
                "Unable to delete your review."
            );

        } finally {
            setReviewSaving(false);
        }
    };

    // Cancel review editing
    const cancelEditing = () => {
        setRating(myReview?.rating || 0);
        setReviewText(myReview?.review || "");
        setEditing(false);
        setReviewError("");
        setReviewSuccess("");
    };

    const averageRating = reviews.length
        ? (
            reviews.reduce(
                (total, item) => total + item.rating,
                0
            ) / reviews.length
        ).toFixed(1)
        : null;

    // Game loading screen
    if (loading) {
        return (
            <section className="flex min-h-[70vh] flex-col items-center justify-center gap-4">

                <LoaderCircle
                    size={44}
                    className="animate-spin text-ocean-accent"
                />

                <p className="text-sm text-ocean-muted">
                    Loading game details...
                </p>

            </section>
        );
    }

    // Game error screen
    if (error || !game) {
        return (
            <section className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">

                <AlertCircle
                    size={48}
                    className="mb-5 text-red-400"
                />

                <h1 className="font-heading text-3xl font-bold">
                    Unable to load game
                </h1>

                <p className="mt-3 text-ocean-muted">
                    {error || "Game not found."}
                </p>

                <button
                    type="button"
                    onClick={() =>
                        setRetryCount((previous) => previous + 1)
                    }
                    className="mt-6 flex items-center gap-2 rounded-xl bg-ocean-accent px-6 py-3 font-semibold text-ocean-bg"
                >
                    <RotateCcw size={17} />
                    Try Again
                </button>

                <Link
                    to="/discover"
                    className="mt-5 text-sm text-ocean-muted hover:text-ocean-accent"
                >
                    Back to Discover
                </Link>

            </section>
        );
    }

    return (
        <div className="min-h-screen">

            {/* Hero Section */}
            <section className="relative isolate flex min-h-[520px] items-end overflow-hidden">

                {game.background_image && (
                    <img
                        src={game.background_image}
                        alt={game.name}
                        className="absolute inset-0 -z-30 h-full w-full object-cover"
                    />
                )}

                <div className="absolute inset-0 -z-20 bg-black/45" />

                <div className="absolute inset-0 -z-10 bg-linear-to-t from-ocean-bg via-ocean-bg/65 to-transparent" />

                <div className="mx-auto w-full max-w-7xl px-6 pt-12 pb-12 lg:px-10">

                    <Link
                        to="/discover"
                        className="mb-12 inline-flex items-center gap-2 text-sm font-medium text-white/80 transition-colors hover:text-ocean-accent"
                    >
                        <ArrowLeft size={18} />
                        Back to Discover
                    </Link>

                    <div className="mb-5 flex flex-wrap gap-2">

                        {game.genres?.map((genre) => (
                            <span
                                key={genre.id}
                                className="rounded-full border border-ocean-accent/30 bg-ocean-accent/10 px-4 py-1.5 text-xs font-semibold text-ocean-accent"
                            >
                                {genre.name}
                            </span>
                        ))}

                    </div>

                    <h1 className="max-w-5xl font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-7xl">
                        {game.name}
                    </h1>

                    <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-ocean-text">

                        <div className="flex items-center gap-2">
                            <CalendarDays
                                size={18}
                                className="text-ocean-accent"
                            />
                            {formatDate(game.released)}
                        </div>

                        {game.rating > 0 && (
                            <div className="flex items-center gap-2">

                                <Star
                                    size={19}
                                    className="fill-ocean-accent text-ocean-accent"
                                />

                                <span className="font-semibold">
                                    {game.rating.toFixed(1)}/5
                                </span>

                                <span className="text-ocean-muted">
                                    RAWG
                                </span>

                            </div>
                        )}

                        {game.metacritic != null && (
                            <div className="flex items-center gap-2">

                                <span className="rounded-lg border border-ocean-accent/30 bg-ocean-accent/10 px-3 py-1.5 font-bold text-ocean-accent">
                                    {game.metacritic}
                                </span>

                                <span className="text-ocean-muted">
                                    Metacritic
                                </span>

                            </div>
                        )}

                    </div>

                </div>

            </section>

            {/* Main Content */}
            <div className="mx-auto max-w-7xl px-6 pt-8 pb-20 lg:px-10">

                <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">

                    {/* Left Column */}
                    <div className="min-w-0 space-y-10">

                        {/* About */}
                        <section>

                            <h2 className="mb-5 font-heading text-2xl font-bold">
                                About the Game
                            </h2>

                            <p className="whitespace-pre-line text-sm leading-8 text-ocean-muted sm:text-base">

                                {game.description_raw ||
                                    "No description available."}

                            </p>

                        </section>

                        {/* Game Information */}
                        <section className="rounded-2xl border border-ocean-border bg-ocean-surface/60 p-6">

                            <h2 className="mb-7 font-heading text-xl font-bold">
                                Game Information
                            </h2>

                            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">

                                <InfoItem
                                    label="Developer"
                                    value={game.developers
                                        ?.map((item) => item.name)
                                        .join(", ")}
                                />

                                <InfoItem
                                    label="Publisher"
                                    value={game.publishers
                                        ?.map((item) => item.name)
                                        .join(", ")}
                                />

                                <InfoItem
                                    label="Release Date"
                                    value={formatDate(game.released)}
                                />

                                <InfoItem
                                    label="Genres"
                                    value={game.genres
                                        ?.map((item) => item.name)
                                        .join(", ")}
                                />

                                <InfoItem
                                    label="Platforms"
                                    value={game.platforms
                                        ?.map((item) => item.platform?.name)
                                        .filter(Boolean)
                                        .join(", ")}
                                />

                                <InfoItem
                                    label="Age Rating"
                                    value={game.esrb_rating?.name || "Not rated"}
                                />

                            </div>

                        </section>

                        {/* Community Reviews */}
                        <section>

                            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                                <div>

                                    <div className="flex items-center gap-3">

                                        <MessageSquare
                                            size={23}
                                            className="text-ocean-accent"
                                        />

                                        <h2 className="font-heading text-2xl font-bold">
                                            Community Reviews
                                        </h2>

                                    </div>

                                    {!reviewsLoading && !reviewsError && (
                                        <p className="mt-2 text-sm text-ocean-muted">
                                            {reviews.length} community ratings
                                        </p>
                                    )}

                                </div>

                                {!reviewsLoading &&
                                    !reviewsError &&
                                    averageRating && (

                                    <div className="flex items-center gap-2 rounded-xl border border-ocean-border bg-ocean-surface px-4 py-3">

                                        <Star
                                            size={20}
                                            className="fill-ocean-accent text-ocean-accent"
                                        />

                                        <span className="font-heading text-xl font-bold">
                                            {averageRating}
                                        </span>

                                        <span className="text-sm text-ocean-muted">
                                            / 5
                                        </span>

                                    </div>

                                )}

                            </div>

                            {reviewsLoading ? (

                                <div className="flex justify-center py-12">

                                    <LoaderCircle
                                        size={30}
                                        className="animate-spin text-ocean-accent"
                                    />

                                </div>

                            ) : reviewsError ? (

                                <div className="rounded-xl border border-ocean-border bg-ocean-surface p-6 text-center">

                                    <p className="text-sm text-red-400">
                                        {reviewsError}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setReviewsRetry(
                                                (previous) => previous + 1
                                            )
                                        }
                                        className="mt-4 text-sm text-ocean-accent"
                                    >
                                        Try Again
                                    </button>

                                </div>

                            ) : reviews.length === 0 ? (

                                <div className="rounded-2xl border border-dashed border-ocean-border bg-ocean-surface/40 p-10 text-center">

                                    <MessageSquare
                                        size={38}
                                        className="mx-auto mb-4 text-ocean-muted"
                                    />

                                    <h3 className="font-heading text-lg font-semibold">
                                        No reviews yet
                                    </h3>

                                    <p className="mt-2 text-sm text-ocean-muted">
                                        Be the first to share your experience.
                                    </p>

                                </div>

                            ) : (

                                <div className="space-y-4">

                                    {reviews.map((item) => (
                                        <ReviewCard
                                            key={item._id}
                                            item={item}
                                            currentUserId={currentUserId}
                                        />
                                    ))}

                                </div>

                            )}

                        </section>

                    </div>

                    {/* Right Column */}
                    <aside className="space-y-6">

                        {/* Collection */}
                        <section className="rounded-2xl border border-ocean-border bg-ocean-surface p-6">

                            <h2 className="font-heading text-xl font-bold">
                                Your Collection
                            </h2>

                            <p className="mt-2 mb-6 text-sm text-ocean-muted">
                                Keep track of your gaming journey.
                            </p>

                            {authLoading ? (

                                <LoaderCircle
                                    size={26}
                                    className="mx-auto animate-spin text-ocean-accent"
                                />

                            ) : !isAuthenticated ? (

                                <Link
                                    to="/login"
                                    className="flex items-center justify-center gap-2 rounded-xl bg-ocean-accent px-4 py-3 text-sm font-semibold text-ocean-bg transition-colors hover:bg-ocean-hover"
                                >
                                    <LogIn size={18} />
                                    Sign In to Continue
                                </Link>

                            ) : (

                                <div className="space-y-3">

                                    <button
                                        type="button"
                                        aria-pressed={played}
                                        disabled={
                                            statusLoading ||
                                            statusSaving ||
                                            Boolean(statusError)
                                        }
                                        onClick={() =>
                                            updateStatus("played")
                                        }
                                        className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-semibold transition-colors disabled:opacity-50 ${
                                            played
                                                ? "border-ocean-accent bg-ocean-accent text-ocean-bg"
                                                : "border-ocean-border bg-ocean-bg text-ocean-text hover:border-ocean-accent"
                                        }`}
                                    >

                                        {played ? (
                                            <CheckCircle2 size={20} />
                                        ) : (
                                            <Gamepad2 size={20} />
                                        )}

                                        {played
                                            ? "Played"
                                            : "Mark as Played"}

                                    </button>

                                    <button
                                        type="button"
                                        aria-pressed={wishlist}
                                        disabled={
                                            statusLoading ||
                                            statusSaving ||
                                            Boolean(statusError)
                                        }
                                        onClick={() =>
                                            updateStatus("wishlist")
                                        }
                                        className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-semibold transition-colors disabled:opacity-50 ${
                                            wishlist
                                                ? "border-ocean-accent bg-ocean-accent text-ocean-bg"
                                                : "border-ocean-border bg-ocean-bg text-ocean-text hover:border-ocean-accent"
                                        }`}
                                    >

                                        {wishlist ? (
                                            <BookmarkCheck size={20} />
                                        ) : (
                                            <Bookmark size={20} />
                                        )}

                                        {wishlist
                                            ? "In Your Wishlist"
                                            : "Add to Wishlist"}

                                    </button>

                                    {(statusLoading || statusSaving) && (
                                        <LoaderCircle
                                            size={20}
                                            className="mx-auto animate-spin text-ocean-accent"
                                        />
                                    )}

                                    {statusError && (

                                        <div role="alert" className="text-center">

                                            <p className="text-xs text-red-400">
                                                {statusError}
                                            </p>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setStatusRetry(
                                                        (previous) => previous + 1
                                                    )
                                                }
                                                className="mt-3 text-xs text-ocean-accent"
                                            >
                                                Reload Status
                                            </button>

                                        </div>

                                    )}

                                </div>

                            )}

                        </section>

                        {/* Personal Rating and Review */}
                        <section className="rounded-2xl border border-ocean-border bg-ocean-surface p-6">

                            <h2 className="font-heading text-xl font-bold">
                                Your Review
                            </h2>

                            <p className="mt-2 mb-6 text-sm text-ocean-muted">
                                Share your gaming experience.
                            </p>

                            {authLoading ? (

                                <LoaderCircle
                                    size={26}
                                    className="mx-auto animate-spin text-ocean-accent"
                                />

                            ) : !isAuthenticated ? (

                                <div className="text-center">

                                    <Star
                                        size={36}
                                        className="mx-auto mb-4 text-ocean-muted"
                                    />

                                    <p className="text-sm text-ocean-muted">
                                        Sign in to rate and review this game.
                                    </p>

                                    <Link
                                        to="/login"
                                        className="mt-5 block rounded-xl border border-ocean-accent/40 px-4 py-3 text-sm font-semibold text-ocean-accent hover:bg-ocean-accent/10"
                                    >
                                        Sign In
                                    </Link>

                                </div>

                            ) : myReviewLoading ? (

                                <LoaderCircle
                                    size={26}
                                    className="mx-auto animate-spin text-ocean-accent"
                                />

                            ) : myReviewError ? (

                                <div role="alert">

                                    <p className="text-sm text-red-400">
                                        {myReviewError}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setMyReviewRetry(
                                                (previous) => previous + 1
                                            )
                                        }
                                        className="mt-4 text-sm text-ocean-accent"
                                    >
                                        Try Again
                                    </button>

                                </div>

                            ) : (

                                <>

                                    {myReview && !editing ? (

                                        /* Saved Review */
                                        <div>

                                            <StarRating
                                                rating={myReview.rating}
                                                disabled
                                            />

                                            <div className="mt-5 rounded-xl border border-ocean-border bg-ocean-bg p-4">

                                                <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-ocean-text">

                                                    {myReview.review ||
                                                        "No written review."}

                                                </p>

                                            </div>

                                            <div className="mt-5 flex gap-3">

                                                <button
                                                    type="button"
                                                    disabled={reviewSaving}
                                                    onClick={() => {
                                                        setEditing(true);
                                                        setReviewError("");
                                                        setReviewSuccess("");
                                                    }}
                                                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-ocean-border px-3 py-3 text-sm hover:border-ocean-accent hover:text-ocean-accent disabled:opacity-50"
                                                >
                                                    <Pencil size={16} />
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={reviewSaving}
                                                    onClick={deleteReview}
                                                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-400/20 px-3 py-3 text-sm text-red-400 hover:bg-red-400/10 disabled:opacity-50"
                                                >
                                                    <Trash2 size={16} />
                                                    Delete
                                                </button>

                                            </div>

                                        </div>

                                    ) : (

                                        /* Create or Edit Review */
                                        <form onSubmit={saveReview}>

                                            <StarRating
                                                rating={rating}
                                                onChange={setRating}
                                                disabled={reviewSaving}
                                            />

                                            <label
                                                htmlFor="review-text"
                                                className="mt-6 mb-2 block text-sm font-medium"
                                            >
                                                Write a review
                                            </label>

                                            <textarea
                                                id="review-text"
                                                value={reviewText}
                                                maxLength={2000}
                                                disabled={reviewSaving}
                                                onChange={(event) =>
                                                    setReviewText(
                                                        event.target.value
                                                    )
                                                }
                                                rows={6}
                                                placeholder="What did you think about this game? (Optional)"
                                                className="w-full resize-y rounded-xl border border-ocean-border bg-ocean-bg p-4 text-sm leading-relaxed outline-none placeholder:text-ocean-muted/60 focus:border-ocean-accent disabled:opacity-50"
                                            />

                                            <p className="mt-2 text-right text-xs text-ocean-muted">
                                                {reviewText.length}/2000
                                            </p>

                                            <button
                                                type="submit"
                                                disabled={
                                                    reviewSaving ||
                                                    rating === 0
                                                }
                                                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-ocean-accent px-4 py-3.5 text-sm font-semibold text-ocean-bg transition-colors hover:bg-ocean-hover disabled:cursor-not-allowed disabled:opacity-40"
                                            >

                                                {reviewSaving && (
                                                    <LoaderCircle
                                                        size={18}
                                                        className="animate-spin"
                                                    />
                                                )}

                                                {reviewSaving
                                                    ? "Saving..."
                                                    : myReview
                                                        ? "Update Review"
                                                        : "Publish Review"}

                                            </button>

                                            {editing && (
                                                <button
                                                    type="button"
                                                    disabled={reviewSaving}
                                                    onClick={cancelEditing}
                                                    className="mt-3 w-full rounded-lg border border-ocean-border py-3 text-sm text-ocean-muted hover:text-ocean-text"
                                                >
                                                    Cancel
                                                </button>
                                            )}

                                        </form>

                                    )}

                                    {reviewError && (
                                        <p
                                            role="alert"
                                            className="mt-4 rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-xs text-red-400"
                                        >
                                            {reviewError}
                                        </p>
                                    )}

                                    {reviewSuccess && (
                                        <p
                                            role="status"
                                            className="mt-4 rounded-lg border border-ocean-accent/20 bg-ocean-accent/10 p-3 text-xs text-ocean-accent"
                                        >
                                            {reviewSuccess}
                                        </p>
                                    )}

                                </>

                            )}

                        </section>

                        {/* RAWG Attribution */}
                        <div className="text-center text-xs text-ocean-muted">

                            Game data provided by{" "}

                            <a
                                href="https://rawg.io/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-ocean-accent hover:underline"
                            >
                                RAWG
                            </a>

                        </div>

                    </aside>

                </div>

            </div>

        </div>
    );
}

function GameDetails() {
    const { id } = useParams();
    const { user } = useAuth();

    const accountKey = user?.id || user?._id || "guest";

    return (
        <GameDetailsContent
            key={`${id}-${accountKey}`}
            id={id}
        />
    );
}

export default GameDetails;