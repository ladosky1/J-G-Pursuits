import type { HTMLAttributes, ReactNode } from "react";

type BadgeVariant =
  | "neutral"
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "job"
  | "gig";

type BadgeSize = "sm" | "md";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  children: ReactNode;
}

const variants: Record<BadgeVariant, string> = {
  neutral: "bg-surface-elevated text-secondary-text",
  brand: "bg-brand/10 text-brand",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
  info: "bg-info/10 text-info",
  job: "bg-job/10 text-job",
  gig: "bg-gig/10 text-gig",
};

const dotColors: Record<BadgeVariant, string> = {
  neutral: "bg-muted-text",
  brand: "bg-brand",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  job: "bg-job",
  gig: "bg-gig",
};

const sizes: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-[10px]",
  md: "px-2.5 py-1 text-xs",
};

const Badge = ({
  variant = "neutral",
  size = "md",
  dot = false,
  children,
  className = "",
  ...props
}: BadgeProps) => {
  return (
    <span
      className={[
        "inline-flex w-fit max-w-full items-center gap-1.5",
        "rounded-full font-semibold leading-none",
        variants[variant],
        sizes[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColors[variant]}`}
        />
      )}

      {children}
    </span>
  );
};

export default Badge;
