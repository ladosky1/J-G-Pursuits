import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { IconArrowRight, IconChartBar } from "@tabler/icons-react";

import Card from "../../../app/components/ui/Card";
import Badge from "../../../app/components/ui/Badge";

import { useOpportunities } from "../../opportunities/hooks/useOpportunities";
import {
  formatMonthLabel,
  formatStatusLabel,
} from "../utils/dashboardFormatters";
import OpportunityDetailsModal from "../../opportunities/components/OpportunityDetailsModal";

import type { DashboardActivity } from "../types/dashboardTypes";

interface DashboardActivityChartProps {
  activity: DashboardActivity[];
}

export const DashboardActivityChart = ({
  activity,
}: DashboardActivityChartProps) => {
  const chartData = Array.from(
    activity.reduce((months, item) => {
      const existing = months.get(item.month) ?? {
        month: item.month,
        jobs: 0,
        gigs: 0,
      };

      if (item.type === "job") {
        existing.jobs = item.count;
      } else {
        existing.gigs = item.count;
      }

      months.set(item.month, existing);
      return months;
    }, new Map<string, { month: string; jobs: number; gigs: number }>()),
  )
    .map(([, value]) => value)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((item) => ({
      ...item,
      monthLabel: formatMonthLabel(item.month),
    }));

  return (
    <Card padding="lg" className="flex h-full min-w-0 flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-primary-text">
            Activity over time
          </h3>
          <p className="mt-1 text-xs text-muted-text">
            Jobs and gigs tracked over the recent months
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs text-secondary-text">
            <span className="h-2 w-2 rounded-sm bg-job" />
            Jobs
          </span>
          <span className="flex items-center gap-1.5 text-xs text-secondary-text">
            <span className="h-2 w-2 rounded-sm bg-gig" />
            Gigs
          </span>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-elevated text-muted-text">
            <IconChartBar size={22} />
          </div>
          <p className="mt-3 text-sm font-medium text-primary-text">
            No activity to display yet
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-text">
            Activity data will appear here as you track more opportunities.
          </p>
        </div>
      ) : (
        <div className="mt-5 min-h-65 min-w-0 w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 4, left: -20, bottom: 0 }}
              barCategoryGap="30%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--app-border)"
                vertical={false}
              />

              <XAxis
                dataKey="monthLabel"
                tick={{
                  fill: "var(--app-text-muted)",
                  fontSize: 11,
                }}
                axisLine={false}
                tickLine={false}
                tickMargin={10}
              />

              <YAxis
                allowDecimals={false}
                tick={{
                  fill: "var(--app-text-muted)",
                  fontSize: 11,
                }}
                axisLine={false}
                tickLine={false}
                width={32}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--app-surface-elevated)",
                  border: "1px solid var(--app-border)",
                  borderRadius: 10,
                  color: "var(--app-text-primary)",
                  fontSize: 12,
                }}
                labelStyle={{
                  color: "var(--app-text-primary)",
                  fontWeight: 600,
                  marginBottom: 4,
                }}
                itemStyle={{
                  color: "var(--app-text-secondary)",
                }}
                cursor={{
                  fill: "var(--app-border)",
                  opacity: 0.2,
                }}
              />

              <Bar
                dataKey="jobs"
                name="Jobs"
                fill="var(--app-job)"
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
              />

              <Bar
                dataKey="gigs"
                name="Gigs"
                fill="var(--app-gig)"
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
};

const getStatusVariant = (
  status: string,
): "neutral" | "success" | "danger" | "warning" | "info" => {
  const normalizedStatus = status.toLowerCase();

  if (["accepted", "completed"].includes(normalizedStatus)) {
    return "success";
  }

  if (
    ["rejected", "withdrawn", "declined", "cancelled"].includes(
      normalizedStatus,
    )
  ) {
    return "danger";
  }

  if (
    ["interview", "offer", "negotiating", "in_progress"].includes(
      normalizedStatus,
    )
  ) {
    return "warning";
  }

  if (["applied", "contacted"].includes(normalizedStatus)) {
    return "info";
  }

  return "neutral";
};

export const DashboardRecentOpportunities = () => {
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<
    string | null
  >(null);

  const { data, isPending, isError, error } = useOpportunities({
    sort: "newest",
    page: 1,
    limit: 5,
  });

  if (isPending) {
    return (
      <Card padding="lg" className="h-full min-w-0">
        <div>
          <div className="h-5 w-40 animate-pulse rounded bg-surface-elevated" />
          <div className="mt-2 h-3 w-48 animate-pulse rounded bg-surface-elevated" />
        </div>

        <div className="mt-6 flex flex-col gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="h-10 w-10 animate-pulse rounded-xl bg-surface-elevated" />
              <div className="min-w-0 flex-1">
                <div className="h-3 w-2/3 animate-pulse rounded bg-surface-elevated" />
                <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-surface-elevated" />
              </div>
              <div className="h-5 w-14 animate-pulse rounded bg-surface-elevated" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card padding="lg" className="h-full min-w-0 border-danger/30">
        <h3 className="text-base font-bold text-primary-text">
          Unable to load recent opportunities
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-secondary-text">
          {error instanceof Error
            ? error.message
            : "Something went wrong while loading your opportunities."}
        </p>
      </Card>
    );
  }

  const opportunities = data?.opportunities ?? [];
  const totalTracked = data?.pagination.total ?? 0;

  return (
    <>
      <Card padding="lg" className="flex h-full min-w-0 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-primary-text">
              Recent opportunities
            </h3>
            <p className="mt-1 text-xs text-muted-text">
              Your latest tracked jobs and gigs
            </p>
          </div>

          <Badge variant="brand" size="sm">
            {totalTracked} tracked
          </Badge>
        </div>

        {opportunities.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <p className="text-sm font-medium text-primary-text">
              No opportunities yet
            </p>
            <p className="mt-1 text-xs text-muted-text">
              Your recently added opportunities will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop layout */}
            <div className="mt-5 hidden min-w-0 md:block">
              <div className="grid grid-cols-[minmax(0,1fr)_56px_82px] items-center gap-3 border-b border-border px-2 pb-3 text-xs font-semibold text-muted-text xl:grid-cols-[minmax(0,1fr)_56px_82px_88px]">
                <span>Opportunity</span>
                <span>Type</span>
                <span>Status</span>
                <span className="hidden xl:block">Follow-up</span>
              </div>

              <div className="divide-y divide-border/70">
                {opportunities.map((opportunity) => (
                  <button
                    key={opportunity._id}
                    type="button"
                    onClick={() =>
                      setSelectedOpportunityId(opportunity._id)
                    }
                    className="grid w-full grid-cols-[minmax(0,1fr)_56px_82px] items-center gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-surface-elevated/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand xl:grid-cols-[minmax(0,1fr)_56px_82px_88px]"
                    aria-label={`View details for ${opportunity.title}`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-primary-text">
                        {opportunity.title}
                      </span>
                      <span className="mt-1 block truncate text-xs text-muted-text">
                        {opportunity.organizationName || "No organization"}
                      </span>
                    </span>

                    <span>
                      <Badge
                        variant={opportunity.type === "job" ? "job" : "gig"}
                        size="sm"
                      >
                        {opportunity.type === "job" ? "Job" : "Gig"}
                      </Badge>
                    </span>

                    <span className="min-w-0">
                      <Badge
                        variant={getStatusVariant(opportunity.status)}
                        size="sm"
                      >
                        {formatStatusLabel(opportunity.status)}
                      </Badge>
                    </span>

                    <span className="hidden truncate text-xs text-secondary-text xl:block">
                      {opportunity.followUpAt
                        ? new Date(
                            opportunity.followUpAt,
                          ).toLocaleDateString()
                        : "—"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile layout */}
            <div className="mt-4 flex flex-col divide-y divide-border/70 md:hidden">
              {opportunities.map((opportunity) => (
                <button
                  key={opportunity._id}
                  type="button"
                  onClick={() => setSelectedOpportunityId(opportunity._id)}
                  className="flex w-full min-w-0 items-center gap-3 py-3 text-left first:pt-0 last:pb-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  aria-label={`View details for ${opportunity.title}`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-elevated text-sm font-bold uppercase text-secondary-text">
                    {opportunity.organizationName?.charAt(0) ||
                      opportunity.title.charAt(0)}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-primary-text">
                      {opportunity.title}
                    </span>
                    <span className="mt-1 block truncate text-xs text-muted-text">
                      {opportunity.organizationName || "No organization"}
                    </span>
                    <span className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge
                        variant={opportunity.type === "job" ? "job" : "gig"}
                        size="sm"
                      >
                        {opportunity.type === "job" ? "Job" : "Gig"}
                      </Badge>
                      <Badge
                        variant={getStatusVariant(opportunity.status)}
                        size="sm"
                      >
                        {formatStatusLabel(opportunity.status)}
                      </Badge>
                    </span>
                  </span>

                  <IconArrowRight
                    size={17}
                    className="shrink-0 text-muted-text"
                  />
                </button>
              ))}
            </div>
          </>
        )}

        <div className="mt-5 border-t border-border/70 pt-4">
          <Link
            to="/opportunities"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-hover"
          >
            View all opportunities
            <IconArrowRight size={16} />
          </Link>
        </div>
      </Card>

      <OpportunityDetailsModal
        opportunityId={selectedOpportunityId}
        opened={Boolean(selectedOpportunityId)}
        onClose={() => setSelectedOpportunityId(null)}
      />
    </>
  );
};