import { IconBriefcase, IconRocket } from "@tabler/icons-react";

import Card from "../../../app/components/ui/Card";
import { formatMetricValue } from "../utils/dashboardFormatters";
import type { DashboardOverview } from "../types/dashboardTypes";

interface DashboardPipelineProps {
  overview: DashboardOverview;
}

const DashboardPipeline = ({ overview }: DashboardPipelineProps) => {
  const activeTotal = overview.activeJobs + overview.activeGigs;

  const jobsPercentage =
    activeTotal > 0 ? (overview.activeJobs / activeTotal) * 100 : 0;

  const gigsPercentage =
    activeTotal > 0 ? (overview.activeGigs / activeTotal) * 100 : 0;

  const pipelines = [
    {
      label: "Active Jobs",
      count: overview.activeJobs,
      percentage: jobsPercentage,
      icon: IconBriefcase,
      colorClass: "bg-job",
    },
    {
      label: "Active Gigs",
      count: overview.activeGigs,
      percentage: gigsPercentage,
      icon: IconRocket,
      colorClass: "bg-gig",
    },
  ];

  return (
    <Card padding="md" className="flex h-full min-w-0 flex-col justify-between">
      <div className="flex items-center gap-2">
        <IconRocket size={20} className="text-brand" />
        <h4 className="text-sm font-bold text-primary-text">Pipeline</h4>
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {pipelines.map((pipeline) => {
          const Icon = pipeline.icon;

          return (
            <div key={pipeline.label} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2 text-secondary-text">
                  <Icon size={16} className="shrink-0" />
                  <span className="text-sm">{pipeline.label}</span>
                </div>

                <span className="text-sm font-bold tabular-nums text-primary-text">
                  {formatMetricValue(pipeline.count)}
                </span>
              </div>

              <div
                className="h-2 overflow-hidden rounded-full bg-surface-elevated"
                role="progressbar"
                aria-label={pipeline.label}
                aria-valuenow={pipeline.count}
                aria-valuemin={0}
                aria-valuemax={activeTotal}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${pipeline.colorClass}`}
                  style={{ width: `${pipeline.percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-muted-text">
        {formatMetricValue(activeTotal)} active opportunities in total
      </p>
    </Card>
  );
};

export default DashboardPipeline;