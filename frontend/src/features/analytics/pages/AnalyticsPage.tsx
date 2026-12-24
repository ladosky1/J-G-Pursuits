
import {
  IconAlertCircle,
  IconChartLine,
  IconCircleCheck,
  IconRefresh,
  IconTargetArrow,
} from "@tabler/icons-react";

import { useDashboard } from "../../dashboard/hooks/useDashboard";
import {
  formatMetricValue,
  formatPercentage,
} from "../../dashboard/utils/dashboardFormatters";

import Button from "../../../app/components/ui/Button";
import Card from "../../../app/components/ui/Card";
import Badge from "../../../app/components/ui/Badge";
import ScrollReveal from "../../../app/components/ScrollReveal";

import AnalyticsCharts from "../components/AnalyticsCharts";

const PerformanceCard = ({
  title,
  rate,
  description,
  primaryLabel,
  primaryValue,
  secondaryLabel,
  secondaryValue,
  icon,
  variant,
}: {
  title: string;
  rate: number | null;
  description: string;
  primaryLabel: string;
  primaryValue: number;
  secondaryLabel: string;
  secondaryValue: number;
  icon: React.ReactNode;
  variant: "job" | "gig";
}) => {
  const progress = rate ?? 0;

  return (
    <Card padding="lg" className="flex h-full flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={[
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              variant === "job"
                ? "bg-job/10 text-job"
                : "bg-gig/10 text-gig",
            ].join(" ")}
          >
            {icon}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-primary-text">
              {title}
            </p>
            <p className="mt-0.5 text-xs text-muted-text">
              {description}
            </p>
          </div>
        </div>

        <Badge variant={variant} size="sm">
          {variant === "job" ? "Jobs" : "Gigs"}
        </Badge>
      </div>

      <div>
        <div className="flex items-end justify-between gap-3">
          <p className="text-3xl font-extrabold tracking-tight text-primary-text sm:text-4xl">
            {formatPercentage(rate)}
          </p>

          <span className="pb-1 text-xs text-muted-text">
            {rate === null ? "No outcomes yet" : "Success rate"}
          </span>
        </div>

        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-surface-elevated"
          role="progressbar"
          aria-label={`${title} progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div
            className={[
              "h-full rounded-full transition-[width] duration-500",
              variant === "job" ? "bg-job" : "bg-gig",
            ].join(" ")}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-border/70 pt-4">
        <div>
          <p className="text-xs text-muted-text">{primaryLabel}</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-primary-text">
            {formatMetricValue(primaryValue)}
          </p>
        </div>

        <div>
          <p className="text-xs text-muted-text">{secondaryLabel}</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-primary-text">
            {formatMetricValue(secondaryValue)}
          </p>
        </div>
      </div>
    </Card>
  );
};

const AnalyticsPage = () => {
  const {
    data: dashboard,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useDashboard();

  if (isPending) {
    return (
      <div className="flex flex-col gap-6">
        <div className="animate-pulse space-y-3">
          <div className="h-3 w-32 rounded bg-surface-elevated" />
          <div className="h-8 w-48 rounded bg-surface-elevated" />
          <div className="h-4 w-72 max-w-full rounded bg-surface-elevated" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-52 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-2xl border border-border bg-surface"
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
              Unable to load analytics
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-secondary-text">
              {error instanceof Error
                ? error.message
                : "Something went wrong while fetching your analytics."}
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

  const { performance } = dashboard;

  return (
    <div className="flex min-w-0 flex-col gap-7 xl:gap-8">
      <ScrollReveal>
      <section className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand">
            Insights & performance
          </p>

          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-primary-text sm:text-3xl">
            Analytics
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-secondary-text">
            Understand your application progress, track gig outcomes, and see
            where your opportunities stand.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={<IconRefresh size={17} />}
          loading={isFetching}
          onClick={() => refetch()}
          aria-label="Refresh analytics"
          title="Refresh analytics"
          className="mt-1 shrink-0"
        >
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </section>
      </ScrollReveal>

      <ScrollReveal delay={0.06}>
      <section className="flex flex-col gap-4">
        <div>
          <div className="flex items-center gap-2">
            <IconTargetArrow size={19} className="text-brand" />
            <h3 className="text-base font-bold text-primary-text">
              Performance overview
            </h3>
          </div>

          <p className="mt-1 text-sm text-muted-text">
            Your success rates based on finalized outcomes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <PerformanceCard
            title="Application success"
            description="Accepted applications versus decided applications"
            rate={performance.applicationSuccess.rate}
            primaryLabel="Accepted"
            primaryValue={performance.applicationSuccess.accepted}
            secondaryLabel="Rejected"
            secondaryValue={performance.applicationSuccess.rejected}
            icon={<IconChartLine size={21} />}
            variant="job"
          />

          <PerformanceCard
            title="Gig completion"
            description="Completed gigs versus finalized gigs"
            rate={performance.gigCompletion.rate}
            primaryLabel="Completed"
            primaryValue={performance.gigCompletion.completed}
            secondaryLabel="Not completed"
            secondaryValue={
              performance.gigCompletion.declined +
              performance.gigCompletion.cancelled
            }
            icon={<IconCircleCheck size={21} />}
            variant="gig"
          />
        </div>
      </section>
      </ScrollReveal>
      
      <ScrollReveal delay={0.1}>
      <AnalyticsCharts
        applicationsOverTime={dashboard.applicationsOverTime}
        jobStatuses={dashboard.jobStatuses}
        gigStatuses={dashboard.gigStatuses}
        categoryBreakdown={dashboard.categoryBreakdown}
      />
      </ScrollReveal>
    </div>
  );
};

export default AnalyticsPage;
