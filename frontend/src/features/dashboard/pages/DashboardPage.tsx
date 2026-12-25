import {
  IconAlertCircle,
  IconRefresh,
} from "@tabler/icons-react";

import { useAuth } from "../../auth/context/useAuth";
import { useDashboard } from "../hooks/useDashboard";

import Button from "../../../app/components/ui/Button";
import Card from "../../../app/components/ui/Card";

import DashboardOverview from "../components/DashboardOverview";
import DashboardPerformance from "../components/DashboardPerformance";
import DashboardPipeline from "../components/DashboardPipeline";
import DashboardReminders from "../components/DashboardReminders";
import {
  DashboardActivityChart,
  DashboardRecentOpportunities,
} from "../components/DashboardActivitySections";
import ScrollReveal from "../../../app/components/ScrollReveal";


const DashboardPage = () => {
  const { user } = useAuth();

  const {
    data: dashboard,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useDashboard();

  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  if (isPending) {
    return (
      <div className="flex flex-col gap-8">
        <div className="animate-pulse rounded-2xl border border-border bg-surface p-6">
          <div className="h-3 w-36 rounded bg-surface-elevated" />
          <div className="mt-3 h-8 w-64 max-w-full rounded bg-surface-elevated" />
          <div className="mt-3 h-4 w-80 max-w-full rounded bg-surface-elevated" />
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <Card padding="lg" className="border-danger/30">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger/10 text-danger">
            <IconAlertCircle size={21} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-primary-text">
              Unable to load dashboard
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-secondary-text">
              {error instanceof Error
                ? error.message
                : "Something went wrong while fetching your dashboard data."}
            </p>

            <Button
              variant="outline"
              size="sm"
              leftIcon={<IconRefresh size={16} />}
              loading={isFetching}
              onClick={() => refetch()}
              className="mt-4"
            >
              Try again
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  if (!dashboard) return null;

  return (
    <div className="flex min-w-0 flex-col gap-6 xl:gap-7">
      {/* Dashboard heading */}
    <ScrollReveal>
    <section className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand">
          Your opportunity overview
        </p>

        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-primary-text sm:text-3xl">
          Welcome back, {firstName}.
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-secondary-text">
          Here's how your jobs and gigs are progressing.
        </p>
      </div>

      <Button
        variant="outline"
        size="sm"
        leftIcon={<IconRefresh size={17} />}
        loading={isFetching}
        onClick={() => refetch()}
        aria-label="Refresh dashboard"
        title="Refresh dashboard"
        className="mt-1 shrink-0"
      >
        <span className="hidden sm:inline">Refresh</span>
      </Button>
    </section>
  </ScrollReveal>
      {/* Overview metrics */}
    <ScrollReveal delay={0.05}>
      <section className="flex min-w-0 flex-col gap-4">
        <div>
          <h3 className="text-base font-bold text-primary-text">
            Overview
          </h3>
          <p className="mt-1 text-sm text-muted-text">
            A snapshot of your tracked opportunities.
          </p>
        </div>

        <DashboardOverview overview={dashboard.overview} />
      </section>
      </ScrollReveal>

      {/* Pipeline first on mobile; reminders first on desktop */}
      <ScrollReveal delay={0.08}>
      <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
        <section className="order-2 flex min-w-0 flex-col gap-3 xl:order-1">
          <div>
            <h3 className="text-base font-bold text-primary-text">
              Reminders
            </h3>
            <p className="mt-1 text-sm text-muted-text">
              Follow-ups that need your attention.
            </p>
          </div>

          <div className="min-h-0 flex-1 *:h-full">
            <DashboardReminders reminders={dashboard.reminders} />
          </div>
        </section>

        <section className="order-1 flex min-w-0 flex-col gap-3 xl:order-2">
          <div>
            <h3 className="text-base font-bold text-primary-text">
              Pipeline & Performance
            </h3>
            <p className="mt-1 text-sm text-muted-text">
              Track active opportunities and outcomes.
            </p>
          </div>

          <div className="grid min-h-0 flex-1 grid-rows-2 gap-3">
            <div className="min-h-0 *:h-full">
              <DashboardPipeline overview={dashboard.overview} />
            </div>

            <div className="min-h-0 *:h-full">
              <DashboardPerformance performance={dashboard.performance} />
            </div>
          </div>
        </section>
      </div>
      </ScrollReveal>

      {/* Recent opportunities first on mobile; activity first on desktop */}
      <ScrollReveal delay={0.1}>
      <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
        <section className="order-2 min-w-0 *:h-full xl:order-1">
          <DashboardActivityChart activity={dashboard.activityOverTime} />
        </section>

        <section className="order-1 min-w-0 *:h-full xl:order-2">
          <DashboardRecentOpportunities />
        </section>
      </div>
      </ScrollReveal>
    </div>
  );
};

export default DashboardPage;