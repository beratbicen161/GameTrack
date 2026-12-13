import { useContext } from "react";
import AuthContext from "./AuthContextCore.js";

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