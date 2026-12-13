import { useEffect, useState } from "react";
import {
    Compass,
    Search,
    SlidersHorizontal,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    RotateCcw,
    AlertCircle,
    Gamepad2,
    X
} from "lucide-react";

import api from "../services/api";
import GameCard from "../components/GameCard";

const PAGE_SIZE = 20;

const genres = [
    { label: "All Genres", value: "" },
    { label: "Action", value: "action" },
    { label: "Adventure", value: "adventure" },
    { label: "RPG", value: "role-playing-games-rpg" },
    { label: "Shooter", value: "shooter" },
    { label: "Strategy", value: "strategy" },
    { label: "Simulation", value: "simulation" },
    { label: "Puzzle", value: "puzzle" },
    { label: "Racing", value: "racing" },
    { label: "Sports", value: "sports" },
    { label: "Platformer", value: "platformer" },
    { label: "Indie", value: "indie" },
    { label: "Fighting", value: "fighting" }
];

const platforms = [
    { label: "All Platforms", value: "" },
    { label: "PC", value: "4" },
    { label: "PlayStation 5", value: "187" },
    { label: "PlayStation 4", value: "18" },
    { label: "PlayStation 3", value: "16" },
    { label: "Xbox Series X/S", value: "186" },
    { label: "Xbox One", value: "1" },
    { label: "Xbox 360", value: "14" },
    { label: "Nintendo Switch", value: "7" },
    { label: "iOS", value: "3" },
    { label: "Android", value: "21" },
    { label: "macOS", value: "5" },
    { label: "Linux", value: "6" }
];

const sortOptions = [
    { label: "Default", value: "" },
    { label: "Most Popular", value: "-added" },
    { label: "Highest Rated", value: "-rating" },
    { label: "Lowest Rated", value: "rating" },
    { label: "Newest Releases", value: "-released" },
    { label: "Oldest Releases", value: "released" },
    { label: "Name: A–Z", value: "name" },
    { label: "Name: Z–A", value: "-name" },
    { label: "Metacritic Score", value: "-metacritic" }
];

const currentYear = new Date().getFullYear();

const years = [
    { label: "All Years", value: "" },
    ...Array.from(
        { length: currentYear - 1970 + 1 },
        (_, index) => {
            const year = String(currentYear - index);

            return {
                label: year,
                value: year
            };
        }
    )
];

// Reusable filter component
function FilterSelect({
    label,
    value,
    options,
    onChange
}) {
    return (
        <div className="min-w-0">

            <label className="mb-2 block text-xs font-medium text-ocean-muted">
                {label}
            </label>

            <div className="relative">

                <select
                    aria-label={label}
                    value={value}
                    onChange={(event) =>
                        onChange(event.target.value)
                    }
                    className="w-full cursor-pointer appearance-none rounded-xl border border-ocean-border bg-ocean-bg px-4 py-3 pr-10 text-sm text-ocean-text outline-none transition-colors focus:border-ocean-accent"
                >

                    {options.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </option>
                    ))}

                </select>

                <ChevronDown
                    size={16}
                    className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ocean-muted"
                />

            </div>

        </div>
    );
}

// Loading skeleton
function GameSkeleton() {
    return (
        <div className="animate-pulse overflow-hidden rounded-xl border border-ocean-border bg-ocean-surface">

            <div className="aspect-[16/10] bg-ocean-border/50" />

            <div className="space-y-4 p-4">

                <div className="h-5 w-3/4 rounded bg-ocean-border/70" />

                <div className="h-3 w-1/2 rounded bg-ocean-border/50" />

            </div>

        </div>
    );
}

function Discover() {
    const [games, setGames] = useState([]);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [genre, setGenre] = useState("");
    const [platform, setPlatform] = useState("");
    const [year, setYear] = useState("");
    const [ordering, setOrdering] = useState("");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalGames, setTotalGames] = useState(0);

    const [hasNextPage, setHasNextPage] = useState(false);
    const [hasPreviousPage, setHasPreviousPage] = useState(false);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const isSearching = search.trim() !== debouncedSearch;

    const hasActiveFilters = Boolean(
        search || genre || platform || year || ordering
    );

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    // Fetch games whenever filters change
    useEffect(() => {
        if (isSearching) return;

        const controller = new AbortController();

        const fetchGames = async () => {
            try {
                setLoading(true);
                setError("");

                const params = {
                    page,
                    page_size: PAGE_SIZE
                };

                if (debouncedSearch) {
                    params.query = debouncedSearch;
                }

                if (genre) {
                    params.genres = genre;
                }

                if (platform) {
                    params.platforms = platform;
                }

                if (year) {
                    params.dates =
                        `${year}-01-01,${year}-12-31`;
                }

                if (ordering) {
                    params.ordering = ordering;
                }

                const response = await api.get("/games", {
                    params,
                    signal: controller.signal
                });

                if (controller.signal.aborted) return;

                const data = response.data;

                setGames(data.results || []);
                setTotalGames(data.count || 0);
                setTotalPages(data.totalPages || 0);

                setHasNextPage(Boolean(data.hasNextPage));
                setHasPreviousPage(Boolean(data.hasPreviousPage));

            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error.response?.data?.message ||
                    "Unable to load games. Please try again."
                );

                setGames([]);
                setTotalGames(0);
                setTotalPages(0);
                setHasNextPage(false);
                setHasPreviousPage(false);

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchGames();

        return () => controller.abort();

    }, [
        debouncedSearch,
        genre,
        platform,
        year,
        ordering,
        page,
        retryCount,
        isSearching
    ]);

    // Update search and reset pagination
    const handleSearchChange = (value) => {
        setSearch(value);
        setPage(1);
    };

    // Update filter and reset pagination
    const handleFilterChange = (setter, value) => {
        setter(value);
        setPage(1);
    };

    // Clear all filters
    const resetFilters = () => {
        setSearch("");
        setDebouncedSearch("");
        setGenre("");
        setPlatform("");
        setYear("");
        setOrdering("");
        setPage(1);
    };

    // Change current page
    const changePage = (newPage) => {
        if (
            newPage < 1 ||
            newPage > totalPages ||
            newPage === page
        ) {
            return;
        }

        setPage(newPage);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const visiblePages = Array.from(
        { length: Math.min(totalPages, 5) },
        (_, index) => {
            const start = Math.max(
                1,
                Math.min(page - 2, totalPages - 4)
            );

            return start + index;
        }
    );

    const isLoading = loading || isSearching;

    return (
        <section className="relative isolate min-h-screen overflow-hidden">

            {/* Background Glow */}
            <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-radial from-ocean-accent/10 to-transparent" />

            <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10 lg:py-20">

                {/* Page Header */}
                <div className="mb-10">

                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-ocean-accent/20 bg-ocean-accent/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-ocean-accent">

                        <Compass size={16} />

                        Explore the world of gaming

                    </div>

                    <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">

                        Discover{" "}

                        <span className="text-ocean-accent">
                            Games
                        </span>

                    </h1>

                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ocean-muted sm:text-base">

                        Find your next adventure. Explore games,
                        discover hidden gems and build your
                        personal gaming collection.

                    </p>

                </div>

                {/* Search and Filters */}
                <div className="mb-10 rounded-2xl border border-ocean-border bg-ocean-surface/60 p-5 shadow-xl shadow-black/10 sm:p-7">

                    {/* Search Input */}
                    <div className="relative">

                        <Search
                            size={22}
                            className="absolute top-1/2 left-5 -translate-y-1/2 text-ocean-accent"
                        />

                        <input
                            type="search"
                            aria-label="Search games"
                            value={search}
                            maxLength={100}
                            onChange={(event) =>
                                handleSearchChange(event.target.value)
                            }
                            placeholder="Search for a game..."
                            className="w-full rounded-xl border border-ocean-border bg-ocean-bg py-4 pr-14 pl-14 text-sm outline-none transition-colors placeholder:text-ocean-muted/60 focus:border-ocean-accent sm:text-base [&::-webkit-search-cancel-button]:hidden"
                        />

                        {search && (

                            <button
                                type="button"
                                aria-label="Clear search"
                                onClick={() => handleSearchChange("")}
                                className="absolute top-1/2 right-5 -translate-y-1/2 text-ocean-muted transition-colors hover:text-ocean-accent"
                            >
                                <X size={20} />
                            </button>

                        )}

                    </div>

                    {/* Filters Header */}
                    <div className="mt-7 mb-5 flex items-center justify-between">

                        <div className="flex items-center gap-2">

                            <SlidersHorizontal
                                size={18}
                                className="text-ocean-accent"
                            />

                            <h2 className="text-sm font-semibold">
                                Filters
                            </h2>

                        </div>

                        {hasActiveFilters && (

                            <button
                                type="button"
                                onClick={resetFilters}
                                className="flex items-center gap-2 text-xs font-medium text-ocean-muted transition-colors hover:text-ocean-accent"
                            >

                                <RotateCcw size={15} />

                                Reset Filters

                            </button>

                        )}

                    </div>

                    {/* Filter Options */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                        <FilterSelect
                            label="Genre"
                            value={genre}
                            options={genres}
                            onChange={(value) =>
                                handleFilterChange(setGenre, value)
                            }
                        />

                        <FilterSelect
                            label="Platform"
                            value={platform}
                            options={platforms}
                            onChange={(value) =>
                                handleFilterChange(setPlatform, value)
                            }
                        />

                        <FilterSelect
                            label="Release Year"
                            value={year}
                            options={years}
                            onChange={(value) =>
                                handleFilterChange(setYear, value)
                            }
                        />

                        <FilterSelect
                            label="Sort By"
                            value={ordering}
                            options={sortOptions}
                            onChange={(value) =>
                                handleFilterChange(setOrdering, value)
                            }
                        />

                    </div>

                </div>

                {/* Results Header */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                    <div>

                        <h2 className="font-heading text-2xl font-bold">

                            {debouncedSearch
                                ? "Search Results"
                                : "Explore Games"}

                        </h2>

                        {!isLoading && !error && (

                            <p className="mt-2 text-sm text-ocean-muted">

                                {totalGames.toLocaleString("en-US")} games found

                                {debouncedSearch && (
                                    <span>
                                        {" "}for{" "}
                                        <span className="font-medium text-ocean-accent">
                                            "{debouncedSearch}"
                                        </span>
                                    </span>
                                )}

                            </p>

                        )}

                    </div>

                    {!isLoading && !error && totalPages > 0 && (

                        <span className="rounded-lg border border-ocean-border bg-ocean-surface px-4 py-2 text-xs text-ocean-muted">

                            Page {page} of{" "}
                            {totalPages.toLocaleString("en-US")}

                        </span>

                    )}

                </div>

                {/* Loading State */}
                {isLoading ? (

                    <div
                        aria-label="Loading games"
                        aria-busy="true"
                        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    >

                        {Array.from(
                            { length: PAGE_SIZE },
                            (_, index) => (
                                <GameSkeleton key={index} />
                            )
                        )}

                    </div>

                ) : error ? (

                    /* Error State */
                    <div
                        role="alert"
                        className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-ocean-border bg-ocean-surface/50 p-8 text-center"
                    >

                        <AlertCircle
                            size={48}
                            className="mb-5 text-red-400"
                        />

                        <h3 className="font-heading text-xl font-semibold">
                            Something went wrong
                        </h3>

                        <p className="mt-3 text-sm text-ocean-muted">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                setRetryCount((previous) => previous + 1)
                            }
                            className="mt-6 flex items-center gap-2 rounded-xl bg-ocean-accent px-6 py-3 text-sm font-semibold text-ocean-bg transition-colors hover:bg-ocean-hover"
                        >

                            <RotateCcw size={17} />

                            Try Again

                        </button>

                    </div>

                ) : games.length === 0 ? (

                    /* Empty State */
                    <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-ocean-border bg-ocean-surface/50 p-8 text-center">

                        <Gamepad2
                            size={56}
                            className="mb-5 text-ocean-muted"
                        />

                        <h3 className="font-heading text-2xl font-semibold">
                            No games found
                        </h3>

                        <p className="mt-3 max-w-sm text-sm text-ocean-muted">

                            Try a different search term or
                            change your filters to discover
                            more games.

                        </p>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-6 flex items-center gap-2 rounded-xl border border-ocean-accent/40 px-6 py-3 text-sm font-semibold text-ocean-accent transition-colors hover:bg-ocean-accent/10"
                        >

                            <RotateCcw size={17} />

                            Clear Filters

                        </button>

                    </div>

                ) : (

                    /* Games Grid */
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                        {games.map((game) => (
                            <GameCard
                                key={game.id}
                                game={game}
                            />
                        ))}

                    </div>

                )}

                {/* Pagination */}
                {!isLoading &&
                    !error &&
                    games.length > 0 &&
                    totalPages > 1 && (

                    <nav
                        aria-label="Game pagination"
                        className="mt-14 flex flex-wrap items-center justify-center gap-2"
                    >

                        {/* Previous Page */}
                        <button
                            type="button"
                            aria-label="Previous page"
                            disabled={!hasPreviousPage}
                            onClick={() => changePage(page - 1)}
                            className="flex h-11 items-center gap-2 rounded-lg border border-ocean-border bg-ocean-surface px-3 text-sm text-ocean-muted transition-colors hover:border-ocean-accent hover:text-ocean-accent disabled:cursor-not-allowed disabled:opacity-30"
                        >

                            <ChevronLeft size={19} />

                            <span className="hidden sm:inline">
                                Previous
                            </span>

                        </button>

                        {/* Page Numbers */}
                        {visiblePages.map((pageNumber) => (

                            <button
                                key={pageNumber}
                                type="button"
                                aria-label={`Page ${pageNumber}`}
                                aria-current={
                                    page === pageNumber
                                        ? "page"
                                        : undefined
                                }
                                disabled={
                                    pageNumber > page && !hasNextPage
                                }
                                onClick={() => changePage(pageNumber)}
                                className={`flex h-11 min-w-11 items-center justify-center rounded-lg px-3 text-sm font-semibold transition-colors disabled:opacity-30 ${
                                    page === pageNumber
                                        ? "bg-ocean-accent text-ocean-bg"
                                        : "border border-ocean-border bg-ocean-surface text-ocean-muted hover:border-ocean-accent hover:text-ocean-accent"
                                }`}
                            >

                                {pageNumber}

                            </button>

                        ))}

                        {/* Next Page */}
                        <button
                            type="button"
                            aria-label="Next page"
                            disabled={!hasNextPage}
                            onClick={() => changePage(page + 1)}
                            className="flex h-11 items-center gap-2 rounded-lg border border-ocean-border bg-ocean-surface px-3 text-sm text-ocean-muted transition-colors hover:border-ocean-accent hover:text-ocean-accent disabled:cursor-not-allowed disabled:opacity-30"
                        >

                            <span className="hidden sm:inline">
                                Next
                            </span>

                            <ChevronRight size={19} />

                        </button>

                    </nav>

                )}

            </div>

        </section>
    );
}

export default Discover;