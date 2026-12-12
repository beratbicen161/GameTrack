import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Gamepad2,
    UserRound,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    AlertCircle,
    LoaderCircle,
    CheckCircle2
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const passwordLengthValid = password.length >= 8;

    const passwordByteLengthValid =
        new TextEncoder().encode(password).length <= 72;

    const passwordsMatch =
        confirmPassword.length > 0 &&
        password === confirmPassword;

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (
            username.trim().length < 3 ||
            username.trim().length > 30
        ) {
            setError("Username must be between 3 and 30 characters.");
            return;
        }

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        if (!passwordLengthValid) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (!passwordByteLengthValid) {
            setError("Password must not exceed 72 bytes.");
            return;
        }

        if (!passwordsMatch) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            await register(
                username.trim(),
                email.trim(),
                password
            );

            navigate("/login", {
                replace: true,
                state: { registered: true }
            });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to create your account. Please try again."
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
                        Join the journey.
                    </h1>

                    <p className="mt-3 text-sm text-ocean-muted">
                        Your gaming story starts here.
                    </p>

                </div>

                {/* Form Card */}
                <div className="rounded-2xl border border-ocean-border bg-ocean-surface/60 p-7 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-9">

                    {error && (
                        <div
                            role="alert"
                            className="mb-6 flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
                        >
                            <AlertCircle size={20} className="shrink-0" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Username */}
                        <div>

                            <label
                                htmlFor="username"
                                className="mb-2 block text-sm font-medium"
                            >
                                Username
                            </label>

                            <div className="relative">

                                <UserRound
                                    size={19}
                                    className="absolute top-1/2 left-4 -translate-y-1/2 text-ocean-muted"
                                />

                                <input
                                    id="username"
                                    type="text"
                                    value={username}
                                    onChange={(event) =>
                                        setUsername(event.target.value)
                                    }
                                    placeholder="Choose your username"
                                    autoComplete="username"
                                    minLength={3}
                                    maxLength={30}
                                    required
                                    className="w-full rounded-xl border border-ocean-border bg-ocean-bg py-3.5 pr-4 pl-12 text-sm outline-none transition-colors placeholder:text-ocean-muted/50 focus:border-ocean-accent"
                                />

                            </div>

                        </div>

                        {/* Email */}
                        <div>

                            <label
                                htmlFor="register-email"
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
                                    id="register-email"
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
                                htmlFor="register-password"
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
                                    id="register-password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    placeholder="Create a password"
                                    autoComplete="new-password"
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

                        {/* Confirm Password */}
                        <div>

                            <label
                                htmlFor="confirm-password"
                                className="mb-2 block text-sm font-medium"
                            >
                                Confirm password
                            </label>

                            <div className="relative">

                                <LockKeyhole
                                    size={19}
                                    className="absolute top-1/2 left-4 -translate-y-1/2 text-ocean-muted"
                                />

                                <input
                                    id="confirm-password"
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={confirmPassword}
                                    onChange={(event) =>
                                        setConfirmPassword(event.target.value)
                                    }
                                    placeholder="Repeat your password"
                                    autoComplete="new-password"
                                    required
                                    className="w-full rounded-xl border border-ocean-border bg-ocean-bg py-3.5 pr-12 pl-12 text-sm outline-none transition-colors placeholder:text-ocean-muted/50 focus:border-ocean-accent"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword
                                        )
                                    }
                                    aria-label={
                                        showConfirmPassword
                                            ? "Hide confirmation password"
                                            : "Show confirmation password"
                                    }
                                    className="absolute top-1/2 right-4 -translate-y-1/2 text-ocean-muted hover:text-ocean-accent"
                                >
                                    {showConfirmPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />}
                                </button>

                            </div>

                        </div>

                        {/* Password Requirements */}
                        <div className="space-y-2 rounded-xl border border-ocean-border bg-ocean-bg/50 p-4">

                            <div
                                className={`flex items-center gap-2 text-xs ${
                                    passwordLengthValid
                                        ? "text-ocean-accent"
                                        : "text-ocean-muted"
                                }`}
                            >
                                <CheckCircle2 size={15} />
                                At least 8 characters
                            </div>

                            <div
                                className={`flex items-center gap-2 text-xs ${
                                    passwordsMatch
                                        ? "text-ocean-accent"
                                        : "text-ocean-muted"
                                }`}
                            >
                                <CheckCircle2 size={15} />
                                Passwords match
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
                                    Creating account...
                                </>
                            ) : (
                                <>
                                    Create Account
                                    <ArrowRight size={19} />
                                </>
                            )}

                        </button>

                    </form>

                    <div className="mt-8 border-t border-ocean-border pt-6 text-center text-sm text-ocean-muted">

                        Already a member?{" "}

                        <Link
                            to="/login"
                            className="font-semibold text-ocean-accent hover:underline"
                        >
                            Sign in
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

export default Register;