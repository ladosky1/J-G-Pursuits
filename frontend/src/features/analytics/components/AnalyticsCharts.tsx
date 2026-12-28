import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import Card from "../../../app/components/ui/Card";
import Badge from "../../../app/components/ui/Badge";

import {
  formatMonthLabel,
  formatMetricValue,
  formatStatusLabel,
} from "../../dashboard/utils/dashboardFormatters";

import type {
  DashboardApplicationActivity,
  DashboardCategoryBreakdown,
  DashboardStatusCount,
} from "../../dashboard/types/dashboardTypes";

import type {
  GigStatus,
  JobStatus,
} from "../../opportunities/types/opportunityTypes";

interface AnalyticsChartsProps {
  applicationsOverTime: DashboardApplicationActivity[];
  jobStatuses: DashboardStatusCount<JobStatus>[];
  gigStatuses: DashboardStatusCount<GigStatus>[];
  categoryBreakdown: DashboardCategoryBreakdown[];
}

const tooltipStyle = {
  backgroundColor: "var(--app-surface-elevated)",
  border: "1px solid var(--app-border)",
  borderRadius: "10px",
  color: "var(--app-text-primary)",
  fontSize: "12px",
};

const axisTick = {
  fill: "var(--app-text-muted)",
  fontSize: 11,
};

const EmptyChart = ({
  title,
  message,
}: {
  title: string;
  message: string;
}) => (
  <div className="flex min-h-55 flex-col items-center justify-center px-5 text-center">
    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-surface-elevated text-muted-text">
      <span className="text-lg">—</span>
    </div>

    <p className="text-sm font-semibold text-primary-text">{title}</p>
    <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-text">
      {message}
    </p>
  </div>
);

const ChartHeading = ({
  title,
  description,
  badge,
}: {
  title: string;
  description: string;
  badge?: React.ReactNode;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div>
      <h4 className="text-sm font-bold text-primary-text">{title}</h4>
      <p className="mt-1 text-xs text-muted-text">{description}</p>
    </div>
    {badge}
  </div>
);

const AnalyticsCharts = ({
  applicationsOverTime,
  jobStatuses,
  gigStatuses,
  categoryBreakdown,
}: AnalyticsChartsProps) => {
  const applicationChartData = [...applicationsOverTime]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((item) => ({
      month: formatMonthLabel(item.month),
      applications: item.count,
    }));

  const jobStatusData = jobStatuses.map((item) => ({
    status: formatStatusLabel(item.status),
    count: item.count,
  }));

  const gigStatusData = gigStatuses.map((item) => ({
    status: formatStatusLabel(item.status),
    count: item.count,
  }));

  const categoryMap = new Map<
    string,
    { category: string; jobs: number; gigs: number }
  >();

  categoryBreakdown.forEach((item) => {
    const existing = categoryMap.get(item.categoryName) ?? {
      category: item.categoryName,
      jobs: 0,
      gigs: 0,
    };

    if (item.type === "job") {
      existing.jobs += item.count;
    } else {
      existing.gigs += item.count;
    }

    categoryMap.set(item.categoryName, existing);
  });

  const categoryChartData = Array.from(categoryMap.values())
    .sort((a, b) => b.jobs + b.gigs - (a.jobs + a.gigs))
    .slice(0, 8);

  const totalApplications = applicationChartData.reduce(
    (total, item) => total + item.applications,
    0,
  );

  const totalJobs = jobStatusData.reduce(
    (total, item) => total + item.count,
    0,
  );

  const totalGigs = gigStatusData.reduce(
    (total, item) => total + item.count,
    0,
  );

  return (
    <div className="flex min-w-0 flex-col gap-7">
      <section className="flex flex-col gap-4">
        <div>
          <h3 className="text-base font-bold text-primary-text">
            Application trends
          </h3>
          <p className="mt-1 text-sm text-muted-text">
            Track how your application activity changes over time.
          </p>
        </div>

        <Card padding="lg">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-primary-text">
                Applications over time
              </h4>
              <p className="mt-1 text-xs text-muted-text">
                Monthly applications recorded over the last six months.
              </p>
            </div>

            <Badge variant="job" size="sm">
              {formatMetricValue(totalApplications)} applications
            </Badge>
          </div>

          {applicationChartData.length === 0 ? (
            <EmptyChart
              title="No application activity yet"
              message="Your application trend will appear here once you start recording job applications."
            />
          ) : (
            <div className="h-65 w-full sm:h-75">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={applicationChartData}
                  margin={{ top: 12, right: 8, left: -18, bottom: 4 }}
                  barCategoryGap="35%"
                >
                  <CartesianGrid
                    stroke="var(--app-border)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={8}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={{ fill: "var(--app-surface-elevated)", opacity: 0.45 }}
                    formatter={(value) => [
                      formatMetricValue(Number(value ?? 0)),
                      "Applications",
                    ]}
                  />

                  <Bar
                    dataKey="applications"
                    name="Applications"
                    fill="#38C9BD"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={44}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </section>

      <section className="flex flex-col gap-4">
        <div>
          <h3 className="text-base font-bold text-primary-text">
            Opportunity distribution
          </h3>
          <p className="mt-1 text-sm text-muted-text">
            See how your tracked jobs and gigs are distributed across statuses.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
          <Card padding="lg">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <ChartHeading
                title="Job statuses"
                description="Distribution across your job pipeline."
                badge={<Badge variant="job" size="sm">Jobs</Badge>}
              />
              <span className="text-xs font-semibold tabular-nums text-secondary-text">
                {formatMetricValue(totalJobs)} total
              </span>
            </div>

            {jobStatusData.length === 0 || totalJobs === 0 ? (
              <EmptyChart
                title="No job data yet"
                message="Job status distribution will appear here when you add opportunities."
              />
            ) : (
              <div
                className="w-full"
                style={{ height: Math.max(240, jobStatusData.length * 42) }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={jobStatusData}
                    layout="vertical"
                    margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
                    barCategoryGap="28%"
                  >
                    <CartesianGrid
                      stroke="var(--app-border)"
                      strokeDasharray="3 3"
                      horizontal={false}
                    />

                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      type="category"
                      dataKey="status"
                      width={88}
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ fill: "var(--app-surface-elevated)", opacity: 0.45 }}
                      formatter={(value) => [
                        formatMetricValue(Number(value ?? 0)),
                        "Jobs",
                      ]}
                    />

                    <Bar
                      dataKey="count"
                      name="Jobs"
                      fill="#38C9BD"
                      radius={[0, 5, 5, 0]}
                      maxBarSize={22}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <Card padding="lg">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <ChartHeading
                title="Gig statuses"
                description="Distribution across your gig pipeline."
                badge={<Badge variant="gig" size="sm">Gigs</Badge>}
              />
              <span className="text-xs font-semibold tabular-nums text-secondary-text">
                {formatMetricValue(totalGigs)} total
              </span>
            </div>

            {gigStatusData.length === 0 || totalGigs === 0 ? (
              <EmptyChart
                title="No gig data yet"
                message="Gig status distribution will appear here when you add opportunities."
              />
            ) : (
              <div
                className="w-full"
                style={{ height: Math.max(240, gigStatusData.length * 42) }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={gigStatusData}
                    layout="vertical"
                    margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
                    barCategoryGap="28%"
                  >
                    <CartesianGrid
                      stroke="var(--app-border)"
                      strokeDasharray="3 3"
                      horizontal={false}
                    />

                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      type="category"
                      dataKey="status"
                      width={100}
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ fill: "var(--app-surface-elevated)", opacity: 0.45 }}
                      formatter={(value) => [
                        formatMetricValue(Number(value ?? 0)),
                        "Gigs",
                      ]}
                    />

                    <Bar
                      dataKey="count"
                      name="Gigs"
                      fill="#F5A742"
                      radius={[0, 5, 5, 0]}
                      maxBarSize={22}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div>
          <h3 className="text-base font-bold text-primary-text">
            Category insights
          </h3>
          <p className="mt-1 text-sm text-muted-text">
            Identify the categories where you are tracking the most opportunities.
          </p>
        </div>

        <Card padding="lg">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <ChartHeading
              title="Opportunities by category"
              description="Jobs and gigs grouped by category."
            />

            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-xs text-secondary-text">
                <span className="h-2 w-2 rounded-full bg-job" />
                Jobs
              </span>
              <span className="flex items-center gap-1.5 text-xs text-secondary-text">
                <span className="h-2 w-2 rounded-full bg-gig" />
                Gigs
              </span>
            </div>
          </div>

          {categoryChartData.length === 0 ? (
            <EmptyChart
              title="No category insights yet"
              message="Category comparisons will appear here once you have opportunities assigned to categories."
            />
          ) : (
            <div
              className="w-full"
              style={{ height: Math.max(260, categoryChartData.length * 48) }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
                  barCategoryGap="30%"
                >
                  <CartesianGrid
                    stroke="var(--app-border)"
                    strokeDasharray="3 3"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    type="category"
                    dataKey="category"
                    width={110}
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={{ fill: "var(--app-surface-elevated)", opacity: 0.45 }}
                    formatter={(value, name) => [
                      formatMetricValue(Number(value ?? 0)),
                      name === "jobs" ? "Jobs" : "Gigs",
                    ]}
                  />

                  <Bar
                    dataKey="jobs"
                    name="Jobs"
                    stackId="category"
                    fill="#38C9BD"
                    maxBarSize={24}
                  />

                  <Bar
                    dataKey="gigs"
                    name="Gigs"
                    stackId="category"
                    fill="#F5A742"
                    radius={[0, 5, 5, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </section>
    </div>
  );
};

export default AnalyticsCharts;
