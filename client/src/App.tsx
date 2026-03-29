import { Routes, Route, Navigate } from "react-router-dom";
import SignupPage from "./components/pages/signup";
import OnboardingPage from "./components/pages/onboarding";
import LoginPage from "./components/pages/login";
import DashBoardPage from "./components/pages/dashboard";
import JourneyPage from "./components/pages/journey";
import LandingPage from "./components/pages/landing";
import PortfolioEditPage from "./components/pages/portfolio-edit";
import PortfolioViewPage from "./components/pages/portfolio-view";
import ProtectedRoute from "./components/atoms/protected-route";
import { useAuth } from "./context/auth-context";
import BasicLoader from "./components/atoms/basic-loader";

function RootRoute() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <BasicLoader color="border-primary" />
      </div>
    );
  }

  if (!isAuthenticated) return <LandingPage />;
  if (!user?.isOnBoarded) return <Navigate to="/onboarding" replace />;
  return <Navigate to="/dashboard" replace />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRoute />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <OnboardingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashBoardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/journey/:id"
        element={
          <ProtectedRoute>
            <JourneyPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/portfolio/edit"
        element={
          <ProtectedRoute>
            <PortfolioEditPage />
          </ProtectedRoute>
        }
      />
      {/* Public portfolio route — no auth */}
      <Route path="/p/:slug" element={<PortfolioViewPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
