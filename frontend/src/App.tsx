import { lazy, Suspense } from "react";
import { Center, Loader } from "@mantine/core";
import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { useAuth } from "./features/auth/context/useAuth";
import { ProtectedRoute } from "./features/auth/components/ProtectedRoute";
import { PublicOnlyRoute } from "./features/auth/components/PublicOnlyRoute";

import AppLayout from "./app/layouts/AppLayout";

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

const RootRedirect = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Center mih="100vh">
        <Loader color="brand" size="md" />
      </Center>
    );
  }

  return (
    <Navigate
      to={isAuthenticated ? "/dashboard" : "/login"}
      replace
    />
  );
};

function App() {
  return (
    <Suspense
      fallback={
        <Center mih="100vh">
          <Loader color="brand" size="md" />
        </Center>
      }
    >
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

            <Route
              path="/opportunities"
              element={<OpportunitiesPage />}
            />

            <Route
              path="/reminders"
              element={<RemindersPage />}
            />

            <Route
              path="/categories"
              element={<CategoriesPage />}
            />

            <Route
              path="/analytics"
              element={<AnalyticsPage />}
            />

            <Route
              path="/settings"
              element={<SettingsPage />}
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
