import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
    Gamepad2,
    Compass,
    Users,
    Menu,
    X,
    ArrowUpRight,
    ChevronDown,
    UserRound,
    Bookmark,
    Settings,
    LogOut,
    CircleUserRound,
    LoaderCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigation = [
    {
        name: "Discover",
        path: "/discover",
        icon: Compass
    },
    {
        name: "Community",
        path: "/community",
        icon: Users
    }
];

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const { user, loading, isAuthenticated, logout } = useAuth();

    const navigate = useNavigate();
    const profileRef = useRef(null);

    const profileNavigation = [
        {
            name: "My Profile",
            path: `/profile/${encodeURIComponent(user?.username || "")}`,
            icon: UserRound
        },
        {
            name: "Played Games",
            path: "/played",
            icon: Gamepad2
        },
        {
            name: "Wishlist",
            path: "/wishlist",
            icon: Bookmark
        },
        {
            name: "Edit Profile",
            path: "/edit-profile",
            icon: Settings
        }
    ];

    // Close all menus
    const closeMenus = () => {
        setMenuOpen(false);
        setProfileOpen(false);
    };

    // Close profile dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setProfileOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setProfileOpen(false);
                setMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    // Logout
    const handleLogout = () => {
        logout();
        closeMenus();
        navigate("/", { replace: true });
    };

    return (
        <header className="sticky top-0 z-50 border-b border-ocean-border/60 bg-ocean-bg/85 backdrop-blur-xl">

            <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">

                {/* Logo */}
                <Link
                    to="/"
                    onClick={closeMenus}
                    className="group flex items-center gap-3"
                >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-ocean-accent/25 bg-ocean-accent/10 transition-colors group-hover:bg-ocean-accent/20">

                        <Gamepad2
                            size={25}
                            className="text-ocean-accent"
                        />

                    </div>

                    <span className="font-heading text-2xl font-bold tracking-tight">
                        Game
                        <span className="text-ocean-accent">
                            Track
                        </span>
                    </span>

                </Link>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-8 md:flex">

                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={closeMenus}
                                className={({ isActive }) =>
                                    `flex items-center gap-2 text-sm font-medium transition-colors duration-200 ${
                                        isActive
                                            ? "text-ocean-accent"
                                            : "text-ocean-muted hover:text-ocean-text"
                                    }`
                                }
                            >
                                <Icon size={17} />
                                {item.name}
                            </NavLink>
                        );
                    })}

                </div>

                {/* Desktop Authentication */}
                <div className="hidden items-center gap-5 md:flex">

                    {loading ? (

                        <LoaderCircle
                            size={22}
                            className="animate-spin text-ocean-accent"
                        />

                    ) : isAuthenticated ? (

                        /* Authenticated User */
                        <div
                            ref={profileRef}
                            className="relative"
                        >

                            {/* Profile Button */}
                            <button
                                type="button"
                                onClick={() =>
                                    setProfileOpen((previous) => !previous)
                                }
                                aria-expanded={profileOpen}
                                aria-controls="profile-dropdown"
                                className="flex items-center gap-3 rounded-xl border border-ocean-border bg-ocean-surface/60 px-3 py-2 transition-all duration-200 hover:border-ocean-accent/50"
                            >

                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-ocean-accent/10 text-ocean-accent">

                                    <CircleUserRound size={22} />

                                </div>

                                <span className="max-w-32 truncate text-sm font-semibold">
                                    {user?.username}
                                </span>

                                <ChevronDown
                                    size={16}
                                    className={`text-ocean-muted transition-transform duration-200 ${
                                        profileOpen ? "rotate-180" : ""
                                    }`}
                                />

                            </button>

                            {/* Profile Dropdown */}
                            {profileOpen && (

                                <div
                                    id="profile-dropdown"
                                    className="absolute top-full right-0 mt-3 w-64 overflow-hidden rounded-xl border border-ocean-border bg-ocean-surface shadow-2xl shadow-black/30"
                                >

                                    {/* User Information */}
                                    <div className="border-b border-ocean-border px-5 py-4">

                                        <p className="truncate text-sm font-semibold text-ocean-text">
                                            {user?.username}
                                        </p>

                                        <p className="mt-1 truncate text-xs text-ocean-muted">
                                            {user?.email}
                                        </p>

                                    </div>

                                    {/* Profile Links */}
                                    <div className="p-2">

                                        {profileNavigation.map((item) => {
                                            const Icon = item.icon;

                                            return (
                                                <Link
                                                    key={item.path}
                                                    to={item.path}
                                                    onClick={closeMenus}
                                                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-ocean-muted transition-colors hover:bg-ocean-accent/10 hover:text-ocean-accent"
                                                >
                                                    <Icon size={18} />
                                                    {item.name}
                                                </Link>
                                            );
                                        })}

                                    </div>

                                    {/* Logout */}
                                    <div className="border-t border-ocean-border p-2">

                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10"
                                        >
                                            <LogOut size={18} />
                                            Sign Out
                                        </button>

                                    </div>

                                </div>

                            )}

                        </div>

                    ) : (

                        /* Guest User */
                        <>

                            <Link
                                to="/login"
                                className="text-sm font-medium text-ocean-muted transition-colors hover:text-ocean-text"
                            >
                                Sign In
                            </Link>

                            <Link
                                to="/register"
                                className="flex items-center gap-2 rounded-lg bg-ocean-accent px-5 py-2.5 text-sm font-semibold text-ocean-bg transition-all duration-300 hover:bg-ocean-hover hover:shadow-lg hover:shadow-ocean-accent/10"
                            >
                                Join GameTrack
                                <ArrowUpRight size={16} />
                            </Link>

                        </>

                    )}

                </div>

                {/* Mobile Menu Button */}
                <button
                    type="button"
                    onClick={() => {
                        setMenuOpen((previous) => !previous);
                        setProfileOpen(false);
                    }}
                    aria-label={menuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={menuOpen}
                    aria-controls="mobile-navigation"
                    className="rounded-lg border border-ocean-border p-2 text-ocean-text md:hidden"
                >
                    {menuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>

            </nav>

            {/* Mobile Navigation */}
            {menuOpen && (

                <div
                    id="mobile-navigation"
                    className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-ocean-border bg-ocean-bg px-6 py-6 md:hidden"
                >

                    <div className="flex flex-col gap-5">

                        {navigation.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={closeMenus}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 text-sm font-medium ${
                                            isActive
                                                ? "text-ocean-accent"
                                                : "text-ocean-muted"
                                        }`
                                    }
                                >
                                    <Icon size={20} />
                                    {item.name}
                                </NavLink>
                            );
                        })}

                        <div className="border-t border-ocean-border pt-5">

                            {loading ? (

                                <div className="flex justify-center py-3">

                                    <LoaderCircle
                                        size={24}
                                        className="animate-spin text-ocean-accent"
                                    />

                                </div>

                            ) : isAuthenticated ? (

                                <>

                                    {/* Mobile User Information */}
                                    <div className="mb-5 flex items-center gap-3 rounded-xl border border-ocean-border bg-ocean-surface p-4">

                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ocean-accent/10 text-ocean-accent">

                                            <CircleUserRound size={26} />

                                        </div>

                                        <div className="min-w-0">

                                            <p className="truncate text-sm font-semibold">
                                                {user?.username}
                                            </p>

                                            <p className="mt-1 truncate text-xs text-ocean-muted">
                                                {user?.email}
                                            </p>

                                        </div>

                                    </div>

                                    {/* Mobile Profile Links */}
                                    <div className="space-y-2">

                                        {profileNavigation.map((item) => {
                                            const Icon = item.icon;

                                            return (
                                                <Link
                                                    key={item.path}
                                                    to={item.path}
                                                    onClick={closeMenus}
                                                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-ocean-muted transition-colors hover:bg-ocean-accent/10 hover:text-ocean-accent"
                                                >
                                                    <Icon size={20} />
                                                    {item.name}
                                                </Link>
                                            );
                                        })}

                                    </div>

                                    {/* Mobile Logout */}
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="mt-5 flex w-full items-center justify-center gap-3 rounded-lg border border-red-500/20 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/20"
                                    >
                                        <LogOut size={18} />
                                        Sign Out
                                    </button>

                                </>

                            ) : (

                                <>

                                    <Link
                                        to="/login"
                                        onClick={closeMenus}
                                        className="block rounded-lg border border-ocean-border px-5 py-3 text-center text-sm font-medium"
                                    >
                                        Sign In
                                    </Link>

                                    <Link
                                        to="/register"
                                        onClick={closeMenus}
                                        className="mt-3 block rounded-lg bg-ocean-accent px-5 py-3 text-center text-sm font-semibold text-ocean-bg"
                                    >
                                        Join GameTrack
                                    </Link>

                                </>

                            )}

                        </div>

                    </div>

                </div>

            )}

        </header>
    );
}

export default Navbar;