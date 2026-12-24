import { lazy, Suspense } from "react";
import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { useAuth } from "./features/auth/context/useAuth";
import { ProtectedRoute } from "./features/auth/components/ProtectedRoute";
import { PublicOnlyRoute } from "./features/auth/components/PublicOnlyRoute";

import AppLayout from "./app/layouts/AppLayout";

const WelcomePage = lazy(
  () => import("./features/auth/pages/WelcomePage"),
);

const LoginPage = lazy(
  () => import("./features/auth/pages/LoginPage"),
);

const RegisterPage = lazy(
  () => import("./features/auth/pages/RegisterPage"),
);

const VerifyEmailPage = lazy(
  () => import("./features/auth/pages/VerifyEmailPage"),
);

const ForgotPasswordPage = lazy(
  () => import("./features/auth/pages/ForgotPasswordPage"),
);

const ResetPasswordPage = lazy(
  () => import("./features/auth/pages/ResetPasswordPage"),
);

const DashboardPage = lazy(
  () => import("./features/dashboard/pages/DashboardPage"),
);

const OpportunitiesPage = lazy(
  () => import("./features/opportunities/pages/OpportunitiesPage"),
);

const RemindersPage = lazy(
  () => import("./features/opportunities/pages/RemindersPage"),
);

const CategoriesPage = lazy(
  () => import("./features/categories/pages/CategoriesPage"),
);

const AnalyticsPage = lazy(
  () => import("./features/analytics/pages/AnalyticsPage"),
);

const SettingsPage = lazy(
  () => import("./features/settings/pages/SettingsPage"),
);

const LoadingFallback = () => (
  <div
    className="flex min-h-dvh items-center justify-center bg-background"
    role="status"
    aria-label="Loading application"
  >
    <div className="flex flex-col items-center gap-4">
      <span className="size-9 animate-spin rounded-full border-[3px] border-brand/20 border-t-brand" />
      <span className="text-xs font-medium tracking-wide text-muted-text">
        Loading...
      </span>
    </div>
  </div>
);

const RootRedirect = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingFallback />;
  }

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : <WelcomePage />;
};

function App() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route path="/" element={<RootRedirect />} />

        {/* Public authentication routes */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* Protected application routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/opportunities" element={<OpportunitiesPage />} />
            <Route path="/reminders" element={<RemindersPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
