import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
    Gamepad2,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    AlertCircle,
    LoaderCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!email.trim() || !password) {
            setError("Please fill in all fields.");
            return;
        }

        try {
            setLoading(true);

            await login(email.trim(), password);

            navigate("/", { replace: true });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to sign in. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="relative isolate flex min-h-[80vh] items-center justify-center overflow-hidden px-6 py-20">

            <div className="absolute inset-0 -z-10 bg-radial from-ocean-accent/10 to-transparent" />

            <div className="w-full max-w-md">

                {/* Header */}
                <div className="mb-8 text-center">

                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-ocean-accent/25 bg-ocean-accent/10">

                        <Gamepad2
                            size={34}
                            className="text-ocean-accent"
                        />

                    </div>

                    <h1 className="font-heading text-4xl font-bold">
                        Welcome back.
                    </h1>

                    <p className="mt-3 text-sm text-ocean-muted">
                        Continue your gaming journey.
                    </p>

                </div>

                {/* Form Card */}
                <div className="rounded-2xl border border-ocean-border bg-ocean-surface/60 p-7 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-9">

                    {location.state?.registered && (
                        <div
                            role="status"
                            className="mb-6 rounded-lg border border-ocean-accent/30 bg-ocean-accent/10 p-4 text-sm text-ocean-accent"
                        >
                            Account created successfully. You can now sign in.
                        </div>
                    )}

                    {error && (
                        <div
                            role="alert"
                            className="mb-6 flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
                        >
                            <AlertCircle size={20} className="shrink-0" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Email */}
                        <div>

                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-medium"
                            >
                                Email address
                            </label>

                            <div className="relative">

                                <Mail
                                    size={19}
                                    className="absolute top-1/2 left-4 -translate-y-1/2 text-ocean-muted"
                                />

                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    required
                                    className="w-full rounded-xl border border-ocean-border bg-ocean-bg py-3.5 pr-4 pl-12 text-sm outline-none transition-colors placeholder:text-ocean-muted/50 focus:border-ocean-accent"
                                />

                            </div>

                        </div>

                        {/* Password */}
                        <div>

                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-medium"
                            >
                                Password
                            </label>

                            <div className="relative">

                                <LockKeyhole
                                    size={19}
                                    className="absolute top-1/2 left-4 -translate-y-1/2 text-ocean-muted"
                                />

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="w-full rounded-xl border border-ocean-border bg-ocean-bg py-3.5 pr-12 pl-12 text-sm outline-none transition-colors placeholder:text-ocean-muted/50 focus:border-ocean-accent"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    className="absolute top-1/2 right-4 -translate-y-1/2 text-ocean-muted hover:text-ocean-accent"
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />}
                                </button>

                            </div>

                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-3 rounded-xl bg-ocean-accent py-4 font-semibold text-ocean-bg transition-all hover:bg-ocean-hover disabled:cursor-not-allowed disabled:opacity-60"
                        >

                            {loading ? (
                                <>
                                    <LoaderCircle
                                        size={20}
                                        className="animate-spin"
                                    />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight size={19} />
                                </>
                            )}

                        </button>

                    </form>

                    <div className="mt-8 border-t border-ocean-border pt-6 text-center text-sm text-ocean-muted">

                        New to GameTrack?{" "}

                        <Link
                            to="/register"
                            className="font-semibold text-ocean-accent hover:underline"
                        >
                            Create an account
                        </Link>

                    </div>

                </div>

                <p className="mt-8 text-center text-xs text-ocean-muted">
                    Beyond the game. Every story matters.
                </p>

            </div>

        </section>
    );
}

export default Login;