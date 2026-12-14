import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../../context/authContext";

// Portier voor een pagina: alleen zichtbaar als iemand is ingelogd
function ProtectedRoute({ children }: { children: ReactNode }) {
    const { username, loading } = useAuth();

    if (loading) {
        return null;
    }

    if (username === null) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}

export default ProtectedRoute;