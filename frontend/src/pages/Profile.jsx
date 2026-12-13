import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
    UserRound,
    CalendarDays,
    Settings,
    Star,
    Gamepad2,
    LoaderCircle,
    AlertCircle,
    ArrowRight
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { getGamesByIds } from "../services/gameService";

import GameCard from "../components/GameCard";
import ProfileStatistics from "../components/ProfileStatistics";

function ProfileContent({ username }) {
    const { user: currentUser } = useAuth();

    const [profile, setProfile] = useState(null);
    const [games, setGames] = useState({});

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const fetchProfile = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    `/users/profile/${encodeURIComponent(username)}`,
                    { signal: controller.signal }
                );

                const data = response.data;

                const ids = [
                    ...data.user.favorites,

                    ...data.playedGames
                        .slice(0, 4)
                        .map((item) => item.gameId),

                    ...data.reviews
                        .slice(0, 5)
                        .map((item) => item.gameId)
                ];

                const gameData = await getGamesByIds(ids);

                if (controller.signal.aborted) return;

                setGames(
                    Object.fromEntries(
                        gameData.map((game) => [game.id, game])
                    )
                );

                setProfile(data);

            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error.response?.data?.message ||
                    "Unable to load profile."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchProfile();

        return () => controller.abort();

    }, [username, retry]);

    if (loading) {
        return (
            <section className="flex min-h-[65vh] items-center justify-center">

                <LoaderCircle
                    size={42}
                    className="animate-spin text-ocean-accent"
                />

            </section>
        );
    }

    if (error || !profile) {
        return (
            <section className="flex min-h-[65vh] flex-col items-center justify-center px-6 text-center">

                <AlertCircle
                    size={45}
                    className="mb-5 text-red-400"
                />

                <h1 className="font-heading text-3xl font-bold">
                    Profile unavailable
                </h1>

                <p className="mt-3 text-ocean-muted">
                    {error}
                </p>

                <button
                    onClick={() => setRetry((value) => value + 1)}
                    className="mt-6 rounded-xl bg-ocean-accent px-6 py-3 font-semibold text-ocean-bg"
                >
                    Try Again
                </button>

                <Link
                    to="/discover"
                    className="mt-5 text-sm text-ocean-accent"
                >
                    Explore Games
                </Link>

            </section>
        );
    }

    const { user, reviews, playedGames } = profile;

    const isOwnProfile =
        currentUser &&
        String(currentUser.id || currentUser._id) ===
        String(user._id);

    const joinedDate = new Date(
        user.createdAt
    ).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });

    return (
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">

            {/* Profile Header */}

            <section className="rounded-2xl border border-ocean-border bg-linear-to-br from-ocean-surface to-ocean-bg p-6 sm:p-10">

                <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">

                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-ocean-accent/30 bg-ocean-accent/10">

                        <UserRound
                            size={44}
                            className="text-ocean-accent"
                        />

                    </div>

                    <div className="min-w-0 flex-1">

                        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-ocean-accent">
                            GameTrack Member
                        </p>

                        <h1 className="wrap-break-word font-heading text-3xl font-bold sm:text-5xl">
                            {user.username}
                        </h1>

                        <p className="mt-4 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-ocean-muted">
                            {user.bio || "No bio yet."}
                        </p>

                        <div className="mt-4 flex items-center gap-2 text-xs text-ocean-muted">

                            <CalendarDays size={15} />

                            Joined {joinedDate}

                        </div>

                    </div>

                    {isOwnProfile && (

                        <Link
                            to="/edit-profile"
                            className="flex shrink-0 items-center gap-2 rounded-xl border border-ocean-accent/40 px-5 py-3 text-sm font-semibold text-ocean-accent hover:bg-ocean-accent/10"
                        >

                            <Settings size={17} />

                            Edit Profile

                        </Link>

                    )}

                </div>

            </section>

            {/* Gaming Statistics */}

            <ProfileStatistics
                key={user.username}
                username={user.username}
            />

            {/* Favorite Games */}

            <section className="mt-12">

                <div className="mb-6 flex items-center gap-3">

                    <Star className="text-ocean-accent" />

                    <h2 className="font-heading text-2xl font-bold">
                        Favorite Games
                    </h2>

                </div>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

                    {Array.from({ length: 4 }, (_, index) => {
                        const id = user.favorites[index];
                        const game = games[id];

                        return game ? (

                            <GameCard
                                key={id}
                                game={game}
                            />

                        ) : (

                            <div
                                key={`empty-${index}`}
                                className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-ocean-border bg-ocean-surface/40 text-ocean-muted"
                            >

                                <Star size={30} />

                                <span className="text-sm">
                                    No Favorite Selected
                                </span>

                            </div>

                        );
                    })}

                </div>

            </section>

            {/* Recently Played */}

            <section className="mt-12">

                <div className="mb-6 flex items-center justify-between gap-4">

                    <h2 className="font-heading text-2xl font-bold">
                        Recently Played
                    </h2>

                    {isOwnProfile && (

                        <Link
                            to="/played"
                            className="flex items-center gap-2 text-sm text-ocean-accent"
                        >

                            View All

                            <ArrowRight size={16} />

                        </Link>

                    )}

                </div>

                {playedGames.length === 0 ? (

                    <p className="rounded-xl border border-dashed border-ocean-border p-8 text-center text-sm text-ocean-muted">
                        No played games yet.
                    </p>

                ) : (

                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

                        {playedGames.slice(0, 4).map((item) => (

                            <GameCard
                                key={item.gameId}
                                game={games[item.gameId]}
                            />

                        ))}

                    </div>

                )}

            </section>

            {/* Recent Reviews */}

            <section className="mt-12">

                <h2 className="mb-6 font-heading text-2xl font-bold">
                    Recent Reviews
                </h2>

                {reviews.length === 0 ? (

                    <p className="rounded-xl border border-dashed border-ocean-border p-8 text-center text-sm text-ocean-muted">
                        No ratings or reviews yet.
                    </p>

                ) : (

                    <div className="space-y-4">

                        {reviews.slice(0, 5).map((item) => {
                            const game = games[item.gameId];

                            return (
                                <article
                                    key={item._id}
                                    className="flex flex-col gap-5 rounded-xl border border-ocean-border bg-ocean-surface p-5 sm:flex-row"
                                >

                                    <Link
                                        to={`/games/${item.gameId}`}
                                        className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ocean-bg sm:w-40"
                                    >

                                        {game?.background_image ? (

                                            <img
                                                src={game.background_image}
                                                alt={game.name}
                                                className="h-full w-full object-cover"
                                            />

                                        ) : (

                                            <Gamepad2 className="text-ocean-muted" />

                                        )}

                                    </Link>

                                    <div className="min-w-0 flex-1">

                                        <Link
                                            to={`/games/${item.gameId}`}
                                            className="font-heading text-lg font-bold hover:text-ocean-accent"
                                        >

                                            {game?.name || `Game #${item.gameId}`}

                                        </Link>

                                        <div className="mt-2 flex gap-1">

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

                                        <p className="mt-4 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-ocean-muted">

                                            {item.review || "Rated without a written review."}

                                        </p>

                                    </div>

                                </article>
                            );
                        })}

                    </div>

                )}

            </section>

        </div>
    );
}

function Profile() {
    const { username } = useParams();

    return (
        <ProfileContent
            key={username}
            username={username}
        />
    );
}

export default Profile;