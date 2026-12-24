
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "motion/react";
import {
  IconBriefcase,
  IconChartBar,
  IconFolders,
  IconHome,
  IconLogout,
  IconSettings,
  IconBell,
  IconAlertCircle,
  IconX,
} from "@tabler/icons-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../features/auth/context/useAuth";
import PageTransition from "../components/PageTransition";
import MobileNavigation from "../components/MobileNavigation";

const navigation = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: IconHome,
    end: true,
  },
  {
    label: "Opportunities",
    path: "/opportunities",
    icon: IconBriefcase,
  },
  {
    label: "Reminders",
    path: "/reminders",
    icon: IconBell,
  },
  {
    label: "Categories",
    path: "/categories",
    icon: IconFolders,
  },
  {
    label: "Analytics",
    path: "/analytics",
    icon: IconChartBar,
  },
];

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/opportunities": "Opportunities",
  "/reminders": "Reminders",
  "/categories": "Categories",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [logoutError, setLogoutError] = useState<string | null>(null);

  const logoutMutation = useMutation({
    mutationFn: logout,

    onMutate: () => {
      setLogoutError(null);
    },

    onError: () => {
      setLogoutError(
        "You have been signed out locally, but the server may not have revoked your session. Check your connection.",
      );
    },

    onSettled: () => {
      navigate("/login", { replace: true });
    },
  });

  const openCreateOpportunity = () => {
    navigate("/opportunities", {
      state: { openCreateOpportunity: true },
    });
  };

  const initials = user?.name?.trim().charAt(0).toUpperCase() || "U";

  const currentPage =
    pageTitles[location.pathname] ?? "Workspace";

  return (
    <div className="min-h-dvh workspace-background text-primary-text">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-surface md:flex">
        {/* Brand */}
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          aria-label="Go to dashboard"
          className="flex h-20 shrink-0 items-center gap-3 px-6 text-left"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <IconBriefcase size={23} stroke={2} />
          </span>

          <span className="text-lg font-extrabold tracking-tight">
            J&G P<span className="text-brand">ursuits</span>
          </span>
        </button>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-text">
            Workspace
          </p>

          <nav
            aria-label="Main navigation"
            className="flex flex-col gap-1.5"
          >
            {navigation.map(({ label, path, icon: Icon, end }) => (
              <NavLink
                key={path}
                to={path}
                end={end}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 overflow-hidden rounded-xl px-3 py-3 text-sm font-semibold transition-colors duration-150 ${
                    isActive
                      ? "bg-brand/10 text-brand"
                      : "text-secondary-text hover:bg-surface-elevated hover:text-primary-text"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="desktop-nav-active"
                        className="absolute inset-y-2 left-0 w-0.75 rounded-r-full bg-brand"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}

                    <Icon size={20} stroke={1.8} />
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Sidebar footer */}
        <div className="shrink-0 border-t border-border p-4">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `mb-3 flex items-center gap-3 rounded-xl px-3 py-3 transition-colors ${
                isActive
                  ? "bg-brand/10"
                  : "hover:bg-surface-elevated"
              }`
            }
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-elevated text-sm font-bold text-brand">
              {initials}
            </span>

            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">
                {user?.name ?? "User"}
              </span>
              <span className="block text-xs text-muted-text">
                Account settings
              </span>
            </span>

            <IconSettings
              size={17}
              className="shrink-0 text-muted-text"
            />
          </NavLink>

          <button
            type="button"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="motion-interactive flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-secondary-text transition-colors hover:bg-surface-elevated hover:text-danger disabled:opacity-50"
          >
            <IconLogout size={18} />
            {logoutMutation.isPending ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="min-h-dvh md:pl-64">
        {/* Workspace topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background px-4 sm:px-6 lg:px-8">
          {/* Mobile brand / Desktop page title */}
          <div className="flex min-w-0 items-center">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 md:hidden"
              aria-label="Go to dashboard"
            >
              <span className="text-lg font-extrabold tracking-tight">
                J&G P<span className="text-brand">ursuits</span>
              </span>
            </button>

            <h1 className="hidden text-lg font-bold md:block">
              {currentPage}
            </h1>
          </div>

          {/* Account actions */}
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-semibold sm:block">
              {user?.name ?? "User"}
            </span>

            <button
              type="button"
              onClick={() => navigate("/settings")}
              aria-label="Account settings"
              title="Account settings"
              className="motion-interactive flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-sm font-bold text-brand hover:border-brand/40 hover:bg-surface-elevated"
            >
              {initials}
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="min-h-[calc(100dvh-4rem)]">
          <div className="mx-auto w-full max-w-[1600px] px-4 py-6 pb-32 sm:px-6 lg:px-8 md:pb-8">
            <PageTransition />
          </div>
        </main>
      </div>

      {/* Mobile navigation */}
      <MobileNavigation
        onCreateOpportunity={openCreateOpportunity}
        onLogout={() => logoutMutation.mutate()}
        isLoggingOut={logoutMutation.isPending}
      />

      {/* Logout error notification */}
      {logoutError && (
        <div
          role="alert"
          className="fixed bottom-24 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 rounded-xl border border-danger/30 bg-surface p-4 shadow-2xl md:bottom-6"
        >
          <IconAlertCircle
            size={20}
            className="mt-0.5 shrink-0 text-danger"
          />

          <p className="min-w-0 flex-1 text-sm leading-6 text-primary-text">
            {logoutError}
          </p>

          <button
            type="button"
            onClick={() => setLogoutError(null)}
            aria-label="Dismiss notification"
            className="shrink-0 rounded-md p-1 text-muted-text transition-colors hover:bg-surface-elevated hover:text-primary-text"
          >
            <IconX size={17} />
          </button>
        </div>
      )}
    </div>
  );
};

export default AppLayout;
