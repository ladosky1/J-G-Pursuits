import {
  IconAlertTriangle,
  IconBell,
  IconCalendarClock,
  IconClock,
} from "@tabler/icons-react";

import Card from "../../../app/components/ui/Card";
import { formatMetricValue } from "../utils/dashboardFormatters";
import type { DashboardReminders as DashboardRemindersType } from "../types/dashboardTypes";

interface DashboardRemindersProps {
  reminders: DashboardRemindersType;
}

const reminderMetrics = [
  {
    key: "upcoming",
    title: "Upcoming",
    description: "Scheduled for later",
    icon: IconCalendarClock,
    color: "var(--app-info)",
  },
  {
    key: "due",
    title: "Due",
    description: "Ready for attention",
    icon: IconClock,
    color: "var(--app-gig)",
  },
  {
    key: "overdue",
    title: "Overdue",
    description: "Past their scheduled time",
    icon: IconAlertTriangle,
    color: "var(--app-gig)",
  },
  {
    key: "sent",
    title: "Sent",
    description: "Reminders already sent",
    icon: IconBell,
    color: "var(--app-success)",
  },
] as const;

const DashboardReminders = ({ reminders }: DashboardRemindersProps) => {
  return (
    <Card
      padding="md"
      className="flex h-full min-w-0 flex-col"
    >
      {reminderMetrics.map((metric, index) => {
        const Icon = metric.icon;

        return (
          <div
            key={metric.key}
            className={[
              "flex min-h-0 flex-1 items-center gap-3 py-3",
              index !== reminderMetrics.length - 1
                ? "border-b border-border/70"
                : "",
            ].join(" ")}
          >
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{
                color: metric.color,
                backgroundColor: `color-mix(in srgb, ${metric.color} 14%, transparent)`,
              }}
            >
              <Icon size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-primary-text">
                {metric.title}
              </p>

              <p className="mt-0.5 text-xs text-muted-text">
                {metric.description}
              </p>
            </div>

            <span className="min-w-8 rounded-lg bg-surface-elevated px-2.5 py-1 text-center text-sm font-bold tabular-nums text-primary-text">
              {formatMetricValue(reminders[metric.key])}
            </span>
          </div>
        );
      })}
    </Card>
  );
};

export default DashboardReminders;