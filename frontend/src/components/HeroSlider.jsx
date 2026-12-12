import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Pause,
    Play
} from "lucide-react";

function HeroSlider({ games = [] }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [paused, setPaused] = useState(false);

    const slides = games
        .filter((game) => game.background_image)
        .slice(0, 5);

    const slideCount = slides.length;

    useEffect(() => {
        if (slideCount <= 1 || paused) return;

        const interval = setInterval(() => {
            setCurrentIndex((previous) =>
                (previous + 1) % slideCount
            );
        }, 6000);

        return () => clearInterval(interval);
    }, [slideCount, paused]);

    const nextSlide = () => {
        if (slideCount > 0) {
            setCurrentIndex((previous) =>
                (previous + 1) % slideCount
            );
        }
    };

    const previousSlide = () => {
        if (slideCount > 0) {
            setCurrentIndex((previous) =>
                (previous - 1 + slideCount) % slideCount
            );
        }
    };

    const activeIndex = slideCount
        ? currentIndex % slideCount
        : 0;

    const currentGame = slides[activeIndex];

    return (
        <section
            className="relative isolate flex min-h-[650px] items-center overflow-hidden border-b border-ocean-border"
            aria-label="Featured games"
        >

            {/* Background Images */}
            {slides.map((game, index) => (
                <div
                    key={game.id}
                    className={`absolute inset-0 -z-30 transition-opacity duration-1000 ${
                        index === activeIndex
                            ? "opacity-100"
                            : "opacity-0"
                    }`}
                >
                    <img
                        src={game.background_image}
                        alt=""
                        className="h-full w-full object-cover object-center"
                    />
                </div>
            ))}

            {/* Cinematic Overlays */}
            <div className="absolute inset-0 -z-20 bg-linear-to-r from-ocean-bg via-ocean-bg/80 to-ocean-bg/15" />

            <div className="absolute inset-0 -z-10 bg-linear-to-t from-ocean-bg via-transparent to-ocean-bg/20" />

            {/* Hero Content */}
            <div className="mx-auto w-full max-w-7xl px-6 py-24 lg:px-10">

                <div className="max-w-3xl">

                    <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-ocean-accent/25 bg-ocean-bg/50 px-4 py-2 backdrop-blur-md">

                        <span className="h-2 w-2 rounded-full bg-ocean-accent" />

                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-ocean-accent">
                            Your gaming journey starts here
                        </span>

                    </div>

                    <h1 className="font-heading text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-8xl">

                        Beyond the game.

                        <span className="mt-2 block text-ocean-accent">
                            Every story matters.
                        </span>

                    </h1>

                    <p className="mt-7 max-w-xl text-base leading-relaxed text-ocean-text/75 md:text-lg">

                        Discover new worlds, build your personal
                        game collection and share your experiences
                        with a community that plays.

                    </p>

                    <div className="mt-9 flex flex-wrap gap-4">

                        <Link
                            to="/discover"
                            className="inline-flex items-center gap-3 rounded-xl bg-ocean-accent px-7 py-4 font-semibold text-ocean-bg transition-all duration-300 hover:-translate-y-1 hover:bg-ocean-hover hover:shadow-xl hover:shadow-ocean-accent/15"
                        >
                            Explore Games
                            <ArrowRight size={20} />
                        </Link>

                        <Link
                            to="/register"
                            className="rounded-xl border border-ocean-text/25 bg-ocean-bg/30 px-7 py-4 font-semibold backdrop-blur-md transition-colors hover:border-ocean-accent hover:text-ocean-accent"
                        >
                            Create Account
                        </Link>

                    </div>

                </div>

            </div>

            {/* Featured Game Information */}
            {currentGame && (
                <div className="absolute right-6 bottom-8 hidden text-right lg:right-12 md:block">

                    <p className="mb-2 text-xs uppercase tracking-widest text-ocean-muted">
                        Featured game
                    </p>

                    <Link
                        to={`/games/${currentGame.id}`}
                        className="font-heading text-xl font-semibold transition-colors hover:text-ocean-accent"
                    >
                        {currentGame.name}
                    </Link>

                </div>
            )}

            {/* Slider Controls */}
            {slideCount > 1 && (
                <div className="absolute bottom-8 left-6 flex items-center gap-3 lg:left-12">

                    <button
                        type="button"
                        onClick={previousSlide}
                        aria-label="Previous slide"
                        className="rounded-full border border-ocean-border bg-ocean-bg/60 p-2 transition-colors hover:border-ocean-accent hover:text-ocean-accent"
                    >
                        <ChevronLeft size={20} />
                    </button>

                    {slides.map((game, index) => (
                        <button
                            type="button"
                            key={game.id}
                            onClick={() => setCurrentIndex(index)}
                            aria-label={`Go to slide ${index + 1}`}
                            aria-current={index === activeIndex}
                            className={`h-2 rounded-full transition-all duration-300 ${
                                index === activeIndex
                                    ? "w-8 bg-ocean-accent"
                                    : "w-2 bg-ocean-muted/50 hover:bg-ocean-muted"
                            }`}
                        />
                    ))}

                    <button
                        type="button"
                        onClick={nextSlide}
                        aria-label="Next slide"
                        className="rounded-full border border-ocean-border bg-ocean-bg/60 p-2 transition-colors hover:border-ocean-accent hover:text-ocean-accent"
                    >
                        <ChevronRight size={20} />
                    </button>

                    <button
                        type="button"
                        onClick={() => setPaused(!paused)}
                        aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                        className="rounded-full border border-ocean-border bg-ocean-bg/60 p-2 hover:text-ocean-accent"
                    >
                        {paused
                            ? <Play size={16} />
                            : <Pause size={16} />
                        }
                    </button>

                </div>
            )}

        </section>
    );
}

export default HeroSlider;