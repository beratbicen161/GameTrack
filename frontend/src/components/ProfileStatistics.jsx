import { useEffect, useState } from "react";

import {
    BarChart3,
    Gamepad2,
    Bookmark,
    MessageSquare,
    Star,
    LoaderCircle,
    AlertCircle,
    RotateCcw
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import api from "../services/api";

function StatCard({ icon: Icon, label, value }) {
    return (
        <div className="rounded-xl border border-ocean-border bg-ocean-surface p-5">

            <Icon
                size={23}
                className="mb-4 text-ocean-accent"
            />

            <p className="font-heading text-3xl font-bold">
                {value}
            </p>

            <p className="mt-2 text-xs text-ocean-muted sm:text-sm">
                {label}
            </p>

        </div>
    );
}

function CustomTooltip({ active, payload }) {
    if (!active || !payload?.length) {
        return null;
    }

    const data = payload[0].payload;

    return (
        <div className="rounded-xl border border-ocean-border bg-ocean-bg p-4 shadow-xl">

            <div className="mb-2 flex items-center gap-2">

                <Star
                    size={16}
                    className="fill-ocean-accent text-ocean-accent"
                />

                <p className="text-sm font-semibold">
                    {data.rating} Star Rating
                </p>

            </div>

            <p className="text-sm text-ocean-muted">
                {data.count} {data.count === 1 ? "rating" : "ratings"}
            </p>

        </div>
    );
}

function ProfileStatistics({ username }) {
    const [statistics, setStatistics] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const fetchStatistics = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    `/users/statistics/${encodeURIComponent(username)}`,
                    {
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setStatistics(response.data);
                }

            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error.response?.data?.message ||
                    "Unable to load statistics."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchStatistics();

        return () => controller.abort();

    }, [username, retry]);

    if (loading) {
        return (
            <section className="mt-8 flex min-h-48 items-center justify-center rounded-xl border border-ocean-border bg-ocean-surface">

                <LoaderCircle
                    size={32}
                    className="animate-spin text-ocean-accent"
                />

            </section>
        );
    }

    if (error || !statistics) {
        return (
            <section className="mt-8 rounded-xl border border-ocean-border bg-ocean-surface p-8 text-center">

                <AlertCircle
                    size={32}
                    className="mx-auto mb-4 text-red-400"
                />

                <p className="text-sm text-ocean-muted">
                    {error || "Statistics unavailable."}
                </p>

                <button
                    type="button"
                    onClick={() => setRetry((value) => value + 1)}
                    className="mx-auto mt-5 flex items-center gap-2 rounded-lg bg-ocean-accent px-5 py-2.5 text-sm font-semibold text-ocean-bg"
                >

                    <RotateCcw size={16} />

                    Try Again

                </button>

            </section>
        );
    }

    const {
        playedCount,
        wishlistCount,
        reviewCount,
        averageRating,
        ratingDistribution
    } = statistics;

    const chartData = ratingDistribution.map((item) => ({
        rating: item.rating,
        label: `${item.rating} ★`,
        count: item.count
    }));

    return (
        <section className="mt-10">

            <div className="mb-6 flex items-center gap-3">

                <BarChart3 className="text-ocean-accent" />

                <h2 className="font-heading text-2xl font-bold">
                    Gaming Statistics
                </h2>

            </div>

            {/* Statistics Cards */}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

                <StatCard
                    icon={Gamepad2}
                    label="Games Played"
                    value={playedCount}
                />

                <StatCard
                    icon={Bookmark}
                    label="Wishlist"
                    value={wishlistCount}
                />

                <StatCard
                    icon={MessageSquare}
                    label="Ratings & Reviews"
                    value={reviewCount}
                />

                <StatCard
                    icon={Star}
                    label="Average Rating"
                    value={
                        reviewCount > 0
                            ? averageRating.toFixed(1)
                            : "—"
                    }
                />

            </div>

            {/* Rating Distribution */}

            <div className="mt-6 rounded-2xl border border-ocean-border bg-ocean-surface p-5 sm:p-8">

                <div className="mb-8 flex flex-wrap items-start justify-between gap-4">

                    <div>

                        <h3 className="font-heading text-xl font-bold">
                            Rating Distribution
                        </h3>

                        <p className="mt-2 text-sm text-ocean-muted">
                            A breakdown of game ratings from 1 to 5 stars.
                        </p>

                    </div>

                    <div className="rounded-lg border border-ocean-accent/20 bg-ocean-accent/10 px-4 py-2">

                        <p className="text-sm font-semibold text-ocean-accent">
                            {reviewCount} Total Ratings
                        </p>

                    </div>

                </div>

                {reviewCount === 0 ? (

                    <div className="flex min-h-64 flex-col items-center justify-center gap-4 text-center">

                        <BarChart3
                            size={45}
                            className="text-ocean-muted"
                        />

                        <h4 className="font-heading text-lg font-semibold">
                            No ratings yet
                        </h4>

                        <p className="max-w-sm text-sm text-ocean-muted">
                            Game ratings will appear here once games have been rated.
                        </p>

                    </div>

                ) : (

                    <div className="h-72 w-full min-w-0 sm:h-80">

                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >

                            <BarChart
                                data={chartData}
                                margin={{
                                    top: 15,
                                    right: 10,
                                    bottom: 10,
                                    left: 0
                                }}
                            >

                                <CartesianGrid
                                    stroke="#23434C"
                                    strokeDasharray="4 4"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="label"
                                    tick={{
                                        fill: "#8EABB3",
                                        fontSize: 12
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <YAxis
                                    allowDecimals={false}
                                    domain={[0, "auto"]}
                                    width={40}
                                    tick={{
                                        fill: "#8EABB3",
                                        fontSize: 12
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <Tooltip
                                    content={<CustomTooltip />}
                                    cursor={{
                                        fill: "rgba(94, 234, 212, 0.06)"
                                    }}
                                />

                                <Bar
                                    dataKey="count"
                                    fill="#5EEAD4"
                                    radius={[6, 6, 0, 0]}
                                    maxBarSize={70}
                                    animationDuration={600}
                                />

                            </BarChart>

                        </ResponsiveContainer>

                    </div>

                )}

            </div>

        </section>
    );
}

export default ProfileStatistics;