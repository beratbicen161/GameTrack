import { Link } from "react-router-dom";
import {
    Star,
    ArrowUpRight,
    Gamepad2,
    CalendarDays
} from "lucide-react";

function GameCard({ game }) {
    const releaseYear = game.released
        ? game.released.slice(0, 4)
        : "TBA";

    const genres = game.genres
        ?.slice(0, 2)
        .map((genre) => genre.name)
        .join(" · ");

    return (
        <Link
            to={`/games/${game.id}`}
            className="group block overflow-hidden rounded-xl border border-ocean-border bg-ocean-surface transition-all duration-300 hover:-translate-y-1 hover:border-ocean-accent/60 hover:shadow-xl hover:shadow-black/20"
        >

            {/* Game Image */}
            <div className="relative aspect-[16/10] overflow-hidden bg-ocean-bg">

                {game.background_image ? (
                    <img
                        src={game.background_image}
                        alt={game.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <Gamepad2
                            size={48}
                            className="text-ocean-muted"
                        />
                    </div>
                )}

                <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />

                {/* RAWG Rating */}
                {game.rating > 0 && (
                    <div
                        title="RAWG community rating"
                        className="absolute top-3 right-3 flex items-center gap-1.5 rounded-lg border border-white/10 bg-ocean-bg/85 px-2.5 py-1.5 backdrop-blur-md"
                    >

                        <Star
                            size={14}
                            className="fill-ocean-accent text-ocean-accent"
                        />

                        <span className="text-xs font-semibold text-ocean-text">
                            {game.rating.toFixed(1)}
                        </span>

                    </div>
                )}

            </div>

            {/* Game Information */}
            <div className="p-4">

                <div className="flex items-start justify-between gap-3">

                    <h3 className="line-clamp-1 font-heading text-lg font-semibold transition-colors group-hover:text-ocean-accent">
                        {game.name}
                    </h3>

                    <ArrowUpRight
                        size={19}
                        className="shrink-0 text-ocean-muted transition-colors group-hover:text-ocean-accent"
                    />

                </div>

                <div className="mt-3 flex items-center gap-2 text-xs text-ocean-muted">

                    <CalendarDays size={14} />

                    <span>{releaseYear}</span>

                    {genres && (
                        <>
                            <span>·</span>
                            <span className="truncate">
                                {genres}
                            </span>
                        </>
                    )}

                </div>

            </div>

        </Link>
    );
}

export default GameCard;