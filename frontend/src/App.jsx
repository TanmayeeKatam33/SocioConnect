
import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import Onboarding from "./pages/Onboarding";
import ExistingOnboarding from "./pages/ExistingOnboarding";

import Discover from "./pages/Discover";
import Requests from "./pages/Requests";
import Matches from "./pages/Matches";
import Chats from "./pages/Chats";
import Meetups from "./pages/Meetups";
import Profile from "./pages/Profile";
import Reviews from "./pages/Reviews";
import Settings from "./pages/Settings";
import About from "./pages/About";

import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute, { SessionLoadingScreen } from "./components/common/ProtectedRoute";
import useAuth from "./hooks/useAuth";

function OnboardingRoute() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <SessionLoadingScreen />;
  return isAuthenticated ? <ProtectedRoute><ExistingOnboarding /></ProtectedRoute> : <Onboarding />;
}

function AboutRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <SessionLoadingScreen />;
  }

  if (isAuthenticated) {
    return (
      <AppLayout>
        <About embedded />
      </AppLayout>
    );
  }

  return <About />;
}

export default function App() {
  return (
    <Routes>
      {/* =========================
          PUBLIC ROUTES
      ========================== */}

      <Route
        path="/"
        element={<Landing />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/signup"
        element={<Register />}
      />

      {/* Email verification */}
      <Route
        path="/verify-email"
        element={<VerifyEmail />}
      />

      <Route
        path="/about"
        element={<AboutRoute />}
      />

      {/* =========================
          ONBOARDING
      ========================== */}

      <Route
        path="/onboarding"
        element={<OnboardingRoute />}
      />

      {/* =========================
          LOGGED-IN APPLICATION
      ========================== */}

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/discover"
          element={<Discover />}
        />

        <Route
          path="/requests"
          element={<Requests />}
        />

        <Route
          path="/matches"
          element={<Matches />}
        />

        <Route
          path="/chats"
          element={<Chats />}
        />

        <Route
          path="/chats/:userId"
          element={<Chats />}
        />

        <Route
          path="/meetups"
          element={<Meetups />}
        />


        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/profile/:userId"
          element={<Profile />}
        />

        <Route
          path="/reviews"
          element={<Reviews />}
        />

        <Route
          path="/settings"
          element={<Settings />}
        />
      </Route>

      <Route path="/group-meetups" element={<Navigate to="/meetups" replace />} />

      {/* =========================
          UNKNOWN ROUTES
      ========================== */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />
    </Routes>
  );
}
