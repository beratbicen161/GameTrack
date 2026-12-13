import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    UserRound,
    Save,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { getGamesByIds } from "../services/gameService";
import FavoriteGamesPicker from "../components/FavoriteGamesPicker";

function EditProfile() {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [bio, setBio] = useState("");
    const [favorites, setFavorites] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    const [profileSaved, setProfileSaved] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        const fetchProfile = async () => {
            try {
                setLoading(true);
                setLoadError("");

                const response = await api.get("/auth/me", {
                    signal: controller.signal
                });

                const currentUser = response.data.user;

                const favoriteGames = await getGamesByIds(
                    currentUser.favorites || []
                );

                if (controller.signal.aborted) return;

                setUsername(currentUser.username);
                setBio(currentUser.bio || "");
                setFavorites(favoriteGames);

            } catch (error) {
                if (controller.signal.aborted) return;

                setLoadError(
                    error.response?.data?.message ||
                    "Unable to load your profile."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchProfile();

        return () => controller.abort();

    }, [retry]);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (saving || loading || loadError) return;

        setError("");
        setProfileSaved(false);

        const cleanUsername = username.trim();
        const cleanBio = bio.trim();

        if (
            cleanUsername.length < 3 ||
            cleanUsername.length > 30
        ) {
            setError("Username must be between 3 and 30 characters.");
            return;
        }

        if (cleanBio.length > 300) {
            setError("Bio cannot exceed 300 characters.");
            return;
        }

        let profileUpdated = false;

        try {
            setSaving(true);

            await api.put("/users/profile", {
                username: cleanUsername,
                bio: cleanBio
            });

            profileUpdated = true;
            setProfileSaved(true);

            await api.put("/users/favorites", {
                favorites: favorites.map(
                    (game) => Number(game.id)
                )
            });

            await refreshUser();

            navigate(
                `/profile/${encodeURIComponent(cleanUsername)}`,
                { replace: true }
            );

        } catch (error) {
            const message =
                error.response?.data?.message ||
                "Unable to complete profile update.";

            if (profileUpdated) {
                try {
                    await refreshUser();
                } catch {
                    // Keep the form available for retry.
                }

                setError(
                    `Profile details were saved, but the remaining update could not be completed. ${message}`
                );
            } else {
                setError(message);
            }

        } finally {
            setSaving(false);
        }
    };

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

    if (loadError) {
        return (
            <section className="flex min-h-[65vh] flex-col items-center justify-center px-6 text-center">

                <AlertCircle
                    size={42}
                    className="mb-5 text-red-400"
                />

                <p className="text-ocean-muted">
                    {loadError}
                </p>

                <button
                    type="button"
                    onClick={() => setRetry((value) => value + 1)}
                    className="mt-5 rounded-xl bg-ocean-accent px-6 py-3 font-semibold text-ocean-bg"
                >
                    Try Again
                </button>

            </section>
        );
    }

    return (
        <div className="mx-auto max-w-4xl px-6 py-12">

            <Link
                to={`/profile/${encodeURIComponent(user.username)}`}
                className="mb-8 inline-flex items-center gap-2 text-sm text-ocean-muted hover:text-ocean-accent"
            >

                <ArrowLeft size={18} />

                Back to Profile

            </Link>

            <h1 className="font-heading text-4xl font-bold">
                Edit Profile
            </h1>

            <p className="mt-3 mb-10 text-ocean-muted">
                Make your GameTrack profile your own.
            </p>

            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >

                {/* Personal Information */}
                <section className="rounded-2xl border border-ocean-border bg-ocean-surface p-6 sm:p-8">

                    <div className="mb-7 flex items-center gap-3">

                        <UserRound className="text-ocean-accent" />

                        <h2 className="font-heading text-xl font-bold">
                            Personal Information
                        </h2>

                    </div>

                    <label
                        htmlFor="username"
                        className="mb-2 block text-sm font-medium"
                    >
                        Username
                    </label>

                    <input
                        id="username"
                        type="text"
                        value={username}
                        minLength={3}
                        maxLength={30}
                        required
                        disabled={saving}
                        onChange={(event) =>
                            setUsername(event.target.value)
                        }
                        className="w-full rounded-xl border border-ocean-border bg-ocean-bg px-4 py-3.5 text-sm outline-none focus:border-ocean-accent"
                    />

                    <label
                        htmlFor="bio"
                        className="mt-6 mb-2 block text-sm font-medium"
                    >
                        Bio
                    </label>

                    <textarea
                        id="bio"
                        value={bio}
                        maxLength={300}
                        rows={5}
                        disabled={saving}
                        onChange={(event) =>
                            setBio(event.target.value)
                        }
                        placeholder="Tell the community about yourself..."
                        className="w-full resize-y rounded-xl border border-ocean-border bg-ocean-bg p-4 text-sm outline-none focus:border-ocean-accent"
                    />

                    <p className="mt-2 text-right text-xs text-ocean-muted">
                        {bio.length}/300
                    </p>

                </section>

                {/* Favorite Games */}
                <section className="rounded-2xl border border-ocean-border bg-ocean-surface p-6 sm:p-8">

                    <FavoriteGamesPicker
                        favorites={favorites}
                        onChange={setFavorites}
                        disabled={saving}
                    />

                </section>

                {error && (

                    <div
                        role="alert"
                        className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-400"
                    >
                        {error}
                    </div>

                )}

                {profileSaved && error && (

                    <p className="text-sm text-ocean-muted">
                        You can retry without losing your selected favorites.
                    </p>

                )}

                <div className="flex flex-wrap justify-end gap-3">

                    <Link
                        to={`/profile/${encodeURIComponent(user.username)}`}
                        className="rounded-xl border border-ocean-border px-6 py-3.5 text-sm font-medium hover:border-ocean-accent"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center justify-center gap-2 rounded-xl bg-ocean-accent px-6 py-3.5 text-sm font-semibold text-ocean-bg hover:bg-ocean-hover disabled:opacity-50"
                    >

                        {saving ? (

                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />

                        ) : (

                            <Save size={18} />

                        )}

                        {saving ? "Saving..." : "Save Changes"}

                    </button>

                </div>

            </form>

        </div>
    );
}

export default EditProfile;