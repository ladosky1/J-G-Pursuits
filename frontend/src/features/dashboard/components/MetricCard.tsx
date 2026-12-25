import type { ReactNode } from "react";

import Card from "../../../app/components/ui/Card";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  description?: string;
  color?: string;
}

const accentColors: Record<string, string> = {
  brand: "var(--app-brand)",
  teal: "var(--app-job)",
  orange: "var(--app-gig)",
  blue: "var(--app-info)",
  violet: "var(--app-brand)",
  green: "var(--app-success)",
};

const MetricCard = ({
  title,
  value,
  icon,
  description,
  color = "brand",
}: MetricCardProps) => {
  const accentColor =
    accentColors[color] ?? "var(--app-brand)";

  return (
    <Card
      padding="lg"
      className="h-full">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-secondary-text">
            {title}
          </p>

          <p className="mt-3 text-2xl font-extrabold tracking-tight text-primary-text">
            {value}
          </p>

          {description && (
            <p className="mt-2 text-xs leading-relaxed text-muted-text">
              {description}
            </p>
          )}
        </div>

        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          style={{
            color: accentColor,
            backgroundColor: `color-mix(in srgb, ${accentColor} 14%, transparent)`,
          }}>
          {icon}
        </div>
      </div>
    </Card>
  );
};

export default MetricCard;