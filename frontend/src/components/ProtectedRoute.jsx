import { Navigate, Outlet } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
    const { isAuthenticated, loading } = useAuth();

    // Wait for authentication check
    if (loading) {
        return (
            <section className="flex min-h-[65vh] flex-col items-center justify-center gap-4">

                <LoaderCircle
                    size={40}
                    className="animate-spin text-ocean-accent"
                />

                <p className="text-sm text-ocean-muted">
                    Checking your session...
                </p>

            </section>
        );
    }

    // Redirect unauthenticated users
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Allow access
    return <Outlet />;
}

export default ProtectedRoute;