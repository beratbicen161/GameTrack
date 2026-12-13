import { lazy, Suspense } from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    Navigate
} from "react-router-dom";

import { LoaderCircle } from "lucide-react";

import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import { useAuth } from "./context/AuthContext.js";
import { AuthProvider } from "./context/AuthProvider.jsx";

import Home from "./pages/Home";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Discover = lazy(() => import("./pages/Discover"));
const GameDetails = lazy(() => import("./pages/GameDetails"));
const Profile = lazy(() => import("./pages/Profile"));
const EditProfile = lazy(() => import("./pages/EditProfile"));
const Played = lazy(() => import("./pages/Played"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Community = lazy(() => import("./pages/Community"));

function PageLoader() {
    return (
        <section className="flex min-h-[65vh] items-center justify-center">
            <LoaderCircle
                size={40}
                className="animate-spin text-ocean-accent"
            />
        </section>
    );
}

function PlaceholderPage({ title }) {
    return (
        <section className="flex min-h-[65vh] flex-col items-center justify-center px-6 py-20 text-center">

            <span className="mb-4 text-sm font-semibold uppercase tracking-widest text-ocean-accent">
                GameTrack
            </span>

            <h1 className="text-4xl font-bold text-ocean-text md:text-5xl">
                {title}
            </h1>

            <p className="mt-4 text-ocean-muted">
                The page you are looking for does not exist.
            </p>

            <Link
                to="/"
                className="mt-8 rounded-lg bg-ocean-accent px-6 py-3 font-semibold text-ocean-bg transition-colors hover:bg-ocean-hover"
            >
                Back to Home
            </Link>

        </section>
    );
}

function GuestRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return <PageLoader />;
    }

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return children;
}

function App() {
    return (
        <BrowserRouter>

            <AuthProvider>

                <Suspense fallback={<PageLoader />}>

                    <Routes>

                        <Route element={<MainLayout />}>

                            {/* Public Routes */}

                            <Route
                                path="/"
                                element={<Home />}
                            />

                            <Route
                                path="/discover"
                                element={<Discover />}
                            />

                            <Route
                                path="/games/:id"
                                element={<GameDetails />}
                            />

                            <Route
                                path="/profile/:username"
                                element={<Profile />}
                            />

                            <Route
                                path="/community"
                                element={<Community />}
                            />

                            {/* Guest Routes */}

                            <Route
                                path="/login"
                                element={
                                    <GuestRoute>
                                        <Login />
                                    </GuestRoute>
                                }
                            />

                            <Route
                                path="/register"
                                element={
                                    <GuestRoute>
                                        <Register />
                                    </GuestRoute>
                                }
                            />

                            {/* Protected Routes */}

                            <Route element={<ProtectedRoute />}>

                                <Route
                                    path="/edit-profile"
                                    element={<EditProfile />}
                                />

                                <Route
                                    path="/played"
                                    element={<Played />}
                                />

                                <Route
                                    path="/wishlist"
                                    element={<Wishlist />}
                                />

                            </Route>

                            {/* Not Found */}

                            <Route
                                path="*"
                                element={
                                    <PlaceholderPage
                                        title="404 - Page Not Found"
                                    />
                                }
                            />

                        </Route>

                    </Routes>

                </Suspense>

            </AuthProvider>

        </BrowserRouter>
    );
}

export default App;