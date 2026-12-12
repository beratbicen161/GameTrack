import { Link } from "react-router-dom";
import { Gamepad2 } from "lucide-react";

function Footer() {
    return (
        <footer className="border-t border-ocean-border bg-ocean-bg">

            <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">

                <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">

                    {/* Brand */}
                    <div className="lg:col-span-2">

                        <Link
                            to="/"
                            className="inline-flex items-center gap-3"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean-accent/10">
                                <Gamepad2
                                    size={23}
                                    className="text-ocean-accent"
                                />
                            </div>

                            <span className="font-heading text-2xl font-bold">
                                Game
                                <span className="text-ocean-accent">
                                    Track
                                </span>
                            </span>
                        </Link>

                        <p className="mt-5 max-w-sm text-sm leading-relaxed text-ocean-muted">
                            Discover new worlds, build your personal
                            game collection and share your gaming
                            experiences with the community.
                        </p>

                        <p className="mt-4 font-heading text-sm font-medium text-ocean-accent">
                            Beyond the game.
                        </p>

                    </div>

                    {/* Explore */}
                    <div>
                        <h3 className="mb-5 font-heading text-sm font-semibold">
                            Explore
                        </h3>

                        <div className="flex flex-col gap-3 text-sm text-ocean-muted">

                            <Link
                                to="/"
                                className="transition-colors hover:text-ocean-accent"
                            >
                                Home
                            </Link>

                            <Link
                                to="/discover"
                                className="transition-colors hover:text-ocean-accent"
                            >
                                Discover Games
                            </Link>

                            <Link
                                to="/community"
                                className="transition-colors hover:text-ocean-accent"
                            >
                                Community
                            </Link>

                        </div>
                    </div>

                    {/* Account */}
                    <div>
                        <h3 className="mb-5 font-heading text-sm font-semibold">
                            Account
                        </h3>

                        <div className="flex flex-col gap-3 text-sm text-ocean-muted">

                            <Link
                                to="/login"
                                className="transition-colors hover:text-ocean-accent"
                            >
                                Sign In
                            </Link>

                            <Link
                                to="/register"
                                className="transition-colors hover:text-ocean-accent"
                            >
                                Create Account
                            </Link>

                        </div>
                    </div>

                </div>

                {/* Bottom Footer */}
                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-ocean-border pt-6 text-xs text-ocean-muted sm:flex-row">

                    <p>
                        © {new Date().getFullYear()} GameTrack.
                        All rights reserved.
                    </p>

                    <p>
                        Game data provided by{" "}
                        <a
                            href="https://rawg.io/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-ocean-accent hover:underline"
                        >
                            RAWG
                        </a>
                    </p>

                </div>

            </div>

        </footer>
    );
}

export default Footer;