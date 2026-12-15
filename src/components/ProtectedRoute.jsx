import { useSelector } from "react-redux";
import { hasModuleAccess } from "../utils/permission";
import AccessDenied from "./AccessDenied";

export default function ProtectedRoute({
    module,
    action = "view",
    children
}) {
    const { permissions, user } = useSelector(
        (state) => state.auth
    );

    // Permissions are still loading
    if (permissions === null) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-9 h-9 border-4 border-sky-400/20
                    border-t-sky-400 rounded-full animate-spin" />
            </div>
        );
    }

    // Check access
    const hasAccess = hasModuleAccess(
        permissions,
        user,
        module,
        action
    );

    if (!hasAccess) {
        return <AccessDenied />;
    }

    return children;
}