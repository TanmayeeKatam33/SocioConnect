import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

export function SessionLoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-[#f8faff] px-4"
    >
      <div className="text-center">
        {/* Animated blue spinner */}
        <div className="relative mx-auto h-12 w-12">
          <div className="absolute inset-0 rounded-full border-4 border-[#dbe6fb]" />

          <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-[#2563eb] border-r-[#60a5fa]" />
        </div>

        <p className="mt-5 text-sm font-semibold text-slate-600">
          Checking your session...
        </p>

        <div className="mx-auto mt-3 h-1 w-12 overflow-hidden rounded-full bg-[#e8f0ff]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#60a5fa]" />
        </div>
      </div>
    </div>
  );
}

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Show a themed loading screen while authentication is checked.
  if (loading) {
    return <SessionLoadingScreen />;
  }

  // Redirect unauthenticated users to login.
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // Allow authenticated users to access the protected page.
  return children;
}