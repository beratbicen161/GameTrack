import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore existing session
    useEffect(() => {
        const controller = new AbortController();

        const checkAuth = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await api.get("/auth/me", {
                    signal: controller.signal
                });

                setUser(response.data.user);

            } catch (error) {
                if (controller.signal.aborted) return;

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                }

                setUser(null);

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        checkAuth();

        return () => controller.abort();
    }, []);

    // Login
    const login = async (email, password) => {
        const response = await api.post("/auth/login", {
            email,
            password
        });

        const { token, user } = response.data;

        localStorage.setItem("token", token);
        setUser(user);

        return user;
    };

    // Register
    const register = async (username, email, password) => {
        const response = await api.post("/auth/register", {
            username,
            email,
            password
        });

        return response.data;
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    // Update user information
    const refreshUser = async () => {
        const response = await api.get("/auth/me");

        setUser(response.data.user);

        return response.data.user;
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated: Boolean(user),
                login,
                register,
                logout,
                refreshUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used within AuthProvider"
        );
    }

    return context;
}

export default AuthContext;