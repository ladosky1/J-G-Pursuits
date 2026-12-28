import {
  IconChartLine,
  IconCircleCheck,
} from "@tabler/icons-react";

import MetricCard from "./MetricCard";
import {
  formatMetricValue,
  formatPercentage,
} from "../utils/dashboardFormatters";
import type { DashboardPerformance as DashboardPerformanceType } from "../types/dashboardTypes";

interface DashboardPerformanceProps {
  performance: DashboardPerformanceType;
}

const DashboardPerformance = ({
  performance,
}: DashboardPerformanceProps) => {
  const { applicationSuccess, gigCompletion } = performance;

  return (
    <div className="grid h-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
      <MetricCard
        title="Application Success Rate"
        value={formatPercentage(applicationSuccess.rate)}
        description={`${formatMetricValue(applicationSuccess.accepted)} accepted out of ${formatMetricValue(applicationSuccess.decided)} decided applications`}
        icon={<IconChartLine size={21} />}
        color="teal"
      />

      <MetricCard
        title="Gig Completion Rate"
        value={formatPercentage(gigCompletion.rate)}
        description={`${formatMetricValue(gigCompletion.completed)} completed out of ${formatMetricValue(gigCompletion.finalized)} finalized gigs`}
        icon={<IconCircleCheck size={21} />}
        color="green"
      />
    </div>
  );
};

export default DashboardPerformance;