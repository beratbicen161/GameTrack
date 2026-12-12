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

import { AuthProvider, useAuth } from "./context/AuthContext";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Temporary page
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
                This page is under development.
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

// Prevent authenticated users from accessing login/register
function GuestRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <section className="flex min-h-[65vh] items-center justify-center">

                <LoaderCircle
                    size={40}
                    className="animate-spin text-ocean-accent"
                />

            </section>
        );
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

                <Routes>

                    <Route element={<MainLayout />}>

                        {/* Public Routes */}

                        <Route
                            path="/"
                            element={<Home />}
                        />

                        <Route
                            path="/discover"
                            element={<PlaceholderPage title="Discover Games" />}
                        />

                        <Route
                            path="/games/:id"
                            element={<PlaceholderPage title="Game Details" />}
                        />

                        <Route
                            path="/profile/:username"
                            element={<PlaceholderPage title="Profile" />}
                        />

                        <Route
                            path="/community"
                            element={<PlaceholderPage title="Community" />}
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
                                element={<PlaceholderPage title="Edit Profile" />}
                            />

                            <Route
                                path="/played"
                                element={<PlaceholderPage title="Played Games" />}
                            />

                            <Route
                                path="/wishlist"
                                element={<PlaceholderPage title="Wishlist" />}
                            />

                        </Route>

                        {/* Not Found */}

                        <Route
                            path="*"
                            element={<PlaceholderPage title="404 - Page Not Found" />}
                        />

                    </Route>

                </Routes>

            </AuthProvider>

        </BrowserRouter>
    );
}

export default App;