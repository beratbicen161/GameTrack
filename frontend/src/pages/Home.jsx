import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Compass,
    Bookmark,
    Star,
    ArrowRight,
    Users,
    Gamepad2,
    AlertCircle,
    RefreshCw
} from "lucide-react";

import api from "../services/api";
import HeroSlider from "../components/HeroSlider";
import GameCard from "../components/GameCard";

const features = [
    {
        icon: Compass,
        title: "Discover new worlds",
        description:
            "Explore an extensive game library and find your next unforgettable adventure."
    },
    {
        icon: Bookmark,
        title: "Track your journey",
        description:
            "Build your personal collection, organize played games and create your wishlist."
    },
    {
        icon: Star,
        title: "Rate and review",
        description:
            "Share your thoughts, rate your favorite games and discover new perspectives."
    }
];

function Home() {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const fetchGames = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/games", {
                    signal: controller.signal
                });

                setGames(
                    Array.isArray(response.data.results)
                        ? response.data.results
                        : []
                );

            } catch (error) {
                if (error.code !== "ERR_CANCELED") {
                    setError(
                        "We couldn't load the games. Please try again."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchGames();

        return () => controller.abort();

    }, [retryCount]);

    return (
        <div className="overflow-hidden">

            {/* Hero Section */}
            <HeroSlider games={games} />

            {/* Platform Features */}
            <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

                <div className="mb-12 text-center">

                    <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-ocean-accent">
                        Built for players
                    </p>

                    <h2 className="font-heading text-3xl font-bold md:text-5xl">
                        More than just a game library.
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-ocean-muted">
                        A place to celebrate the games you love,
                        remember the worlds you've explored and
                        discover what comes next.
                    </p>

                </div>

                <div className="grid gap-6 md:grid-cols-3">

                    {features.map((feature) => {
                        const Icon = feature.icon;

                        return (
                            <article
                                key={feature.title}
                                className="group rounded-2xl border border-ocean-border bg-ocean-surface/50 p-8 transition-all duration-300 hover:-translate-y-1 hover:border-ocean-accent/40"
                            >

                                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl border border-ocean-accent/20 bg-ocean-accent/10 transition-colors group-hover:bg-ocean-accent/20">

                                    <Icon
                                        size={28}
                                        className="text-ocean-accent"
                                    />

                                </div>

                                <h3 className="font-heading text-xl font-semibold">
                                    {feature.title}
                                </h3>

                                <p className="mt-4 text-sm leading-relaxed text-ocean-muted">
                                    {feature.description}
                                </p>

                            </article>
                        );
                    })}

                </div>

            </section>

            {/* Popular Games */}
            <section className="border-y border-ocean-border/50 bg-ocean-surface/20">

                <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

                    <div className="mb-10 flex flex-wrap items-end justify-between gap-5">

                        <div>

                            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-ocean-accent">
                                Explore the library
                            </p>

                            <h2 className="font-heading text-3xl font-bold md:text-4xl">
                                Popular Games
                            </h2>

                            <p className="mt-3 text-sm text-ocean-muted">
                                Discover popular titles from the gaming world.
                            </p>

                        </div>

                        <Link
                            to="/discover"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-ocean-accent transition-colors hover:text-ocean-hover"
                        >
                            View all games
                            <ArrowRight size={18} />
                        </Link>

                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

                            {Array.from({ length: 8 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="animate-pulse overflow-hidden rounded-xl border border-ocean-border bg-ocean-surface"
                                >
                                    <div className="aspect-[16/10] bg-ocean-border/50" />

                                    <div className="space-y-3 p-4">
                                        <div className="h-5 w-3/4 rounded bg-ocean-border" />
                                        <div className="h-3 w-1/2 rounded bg-ocean-border" />
                                    </div>

                                </div>
                            ))}

                        </div>
                    )}

                    {/* Error State */}
                    {!loading && error && (
                        <div className="rounded-2xl border border-ocean-border bg-ocean-surface p-12 text-center">

                            <AlertCircle
                                size={40}
                                className="mx-auto mb-5 text-ocean-accent"
                            />

                            <p className="text-ocean-muted">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    setRetryCount((previous) => previous + 1)
                                }
                                className="mx-auto mt-6 flex items-center gap-2 rounded-lg bg-ocean-accent px-5 py-3 text-sm font-semibold text-ocean-bg hover:bg-ocean-hover"
                            >
                                <RefreshCw size={16} />
                                Try Again
                            </button>

                        </div>
                    )}

                    {/* Empty State */}
                    {!loading && !error && games.length === 0 && (
                        <div className="rounded-xl border border-ocean-border p-12 text-center text-ocean-muted">
                            No games available at the moment.
                        </div>
                    )}

                    {/* Game Cards */}
                    {!loading && !error && games.length > 0 && (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

                            {games.slice(0, 8).map((game) => (
                                <GameCard
                                    key={game.id}
                                    game={game}
                                />
                            ))}

                        </div>
                    )}

                </div>

            </section>

            {/* Community Section */}
            <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

                <div className="grid items-center gap-12 rounded-3xl border border-ocean-border bg-ocean-surface/50 p-8 md:p-14 lg:grid-cols-2">

                    <div>

                        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-ocean-accent">
                            The community
                        </p>

                        <h2 className="font-heading text-4xl font-bold leading-tight md:text-5xl">
                            Great games.
                            <span className="block text-ocean-accent">
                                Better together.
                            </span>
                        </h2>

                        <p className="mt-6 max-w-lg leading-relaxed text-ocean-muted">
                            Discover what other players are saying,
                            share your experiences and become part
                            of a community that celebrates gaming.
                        </p>

                        <Link
                            to="/community"
                            className="mt-8 inline-flex items-center gap-3 rounded-xl border border-ocean-accent/40 px-6 py-3 font-semibold text-ocean-accent transition-colors hover:bg-ocean-accent hover:text-ocean-bg"
                        >
                            Explore Community
                            <ArrowRight size={18} />
                        </Link>

                    </div>

                    <div className="flex min-h-60 items-center justify-center">

                        <div className="relative flex h-48 w-48 items-center justify-center rounded-full border border-ocean-accent/15 bg-ocean-accent/5">

                            <div className="flex h-36 w-36 items-center justify-center rounded-full border border-ocean-accent/25 bg-ocean-accent/5">

                                <Users
                                    size={65}
                                    strokeWidth={1.3}
                                    className="text-ocean-accent"
                                />

                            </div>

                            <div className="absolute -top-2 right-0 rounded-xl border border-ocean-border bg-ocean-bg p-4 shadow-xl">

                                <Star
                                    size={24}
                                    className="text-ocean-accent"
                                />

                            </div>

                            <div className="absolute bottom-0 -left-3 rounded-xl border border-ocean-border bg-ocean-bg p-4 shadow-xl">

                                <Gamepad2
                                    size={24}
                                    className="text-ocean-accent"
                                />

                            </div>

                        </div>

                    </div>

                </div>

            </section>

            {/* Call to Action */}
            <section className="relative isolate overflow-hidden border-t border-ocean-border py-24">

                <div className="absolute inset-0 -z-10 bg-radial from-ocean-accent/10 to-transparent" />

                <div className="mx-auto max-w-3xl px-6 text-center">

                    <Gamepad2
                        size={48}
                        strokeWidth={1.5}
                        className="mx-auto mb-7 text-ocean-accent"
                    />

                    <h2 className="font-heading text-4xl font-bold md:text-6xl">
                        Your next adventure
                        <span className="block text-ocean-accent">
                            starts here.
                        </span>
                    </h2>

                    <p className="mx-auto mt-6 max-w-xl leading-relaxed text-ocean-muted">
                        Create your free account and start building
                        a collection that tells your gaming story.
                    </p>

                    <Link
                        to="/register"
                        className="mt-9 inline-flex items-center gap-3 rounded-xl bg-ocean-accent px-8 py-4 font-semibold text-ocean-bg transition-all hover:-translate-y-1 hover:bg-ocean-hover"
                    >
                        Join GameTrack
                        <ArrowRight size={20} />
                    </Link>

                </div>

            </section>

        </div>
    );
}

export default Home;