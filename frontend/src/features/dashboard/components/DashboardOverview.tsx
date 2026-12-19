import {
  IconBriefcase,
  IconFolders,
  IconRocket,
  IconTrophy,
} from "@tabler/icons-react";

import Card from "../../../app/components/ui/Card";
import { formatMetricValue } from "../utils/dashboardFormatters";
import type { DashboardOverview as DashboardOverviewType } from "../types/dashboardTypes";

interface DashboardOverviewProps {
  overview: DashboardOverviewType;
}

const metrics = [
  {
    key: "total",
    title: "Total Opportunities",
    description: "All tracked opportunities",
    icon: IconFolders,
    color: "var(--app-brand)",
  },
  {
    key: "jobs",
    title: "Jobs",
    description: "Job opportunities tracked",
    icon: IconBriefcase,
    color: "var(--app-job)",
  },
  {
    key: "gigs",
    title: "Gigs",
    description: "Freelance opportunities tracked",
    icon: IconRocket,
    color: "var(--app-gig)",
  },
  {
    key: "successfulOutcomes",
    title: "Successful Outcomes",
    description: "Accepted jobs and completed gigs",
    icon: IconTrophy,
    color: "var(--app-success)",
  },
] as const;

const DashboardOverview = ({ overview }: DashboardOverviewProps) => {
  const values = {
    total: overview.total,
    jobs: overview.jobs,
    gigs: overview.gigs,
    successfulOutcomes: overview.successfulOutcomes,
  };

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {metrics.map((metric) => {
        const Icon = metric.icon;

        return (
          <Card
            key={metric.key}
            padding="md"
            className="h-full min-w-0"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{
                  color: metric.color,
                  backgroundColor: `color-mix(in srgb, ${metric.color} 14%, transparent)`,
                }}
              >
                <Icon size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="whitespace-normal wrap-break-word text-[11px] font-medium leading-snug text-secondary-text sm:text-xs">
                  {metric.title}
                </p>

                <p className="mt-1 text-2xl font-extrabold leading-none tracking-tight text-primary-text">
                  {formatMetricValue(values[metric.key])}
                </p>

                <p className="mt-1 hidden text-[11px] leading-snug text-muted-text sm:block">
                  {metric.description}
                </p>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

export default DashboardOverview;