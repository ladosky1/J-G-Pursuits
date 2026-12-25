import { motion, useReducedMotion } from "motion/react";
import { IconBriefcase } from "@tabler/icons-react";

type LoadingSize = "sm" | "md" | "lg";

interface LoadingIndicatorProps {
  label?: string;
  size?: LoadingSize;
  inline?: boolean;
  fullScreen?: boolean;
  tone?: "brand" | "current";
}

const sizes: Record<
  LoadingSize,
  { icon: number; wrapper: string }
> = {
  sm: { icon: 16, wrapper: "size-6" },
  md: { icon: 25, wrapper: "size-11" },
  lg: { icon: 32, wrapper: "size-14" },
};

const LoadingIndicator = ({
  label = "Loading...",
  size = "md",
  inline = false,
  fullScreen = false,
  tone = "brand",
}: LoadingIndicatorProps) => {
  const shouldReduceMotion = useReducedMotion();
  const currentSize = sizes[size];

  const icon = (
    <span
      className={`relative flex shrink-0 items-center justify-center ${currentSize.wrapper}`}
      aria-hidden="true"
    >
      <motion.span
        className="absolute inset-0 rounded-full bg-brand/10"
        animate={
          shouldReduceMotion
            ? undefined
            : { scale: [0.85, 1.15, 0.85], opacity: [0.35, 0.7, 0.35] }
        }
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.span
        className={`relative flex items-center justify-center ${
          tone === "current" ? "text-current" : "text-brand"
        }`}
        animate={
          shouldReduceMotion
            ? undefined
            : { y: [0, -3, 0], rotate: [0, -5, 0, 5, 0] }
        }
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <IconBriefcase size={currentSize.icon} stroke={1.8} />
      </motion.span>
    </span>
  );

  if (inline) {
    return (
      <span
        role="status"
        aria-label={label}
        className="inline-flex shrink-0 items-center justify-center"
      >
        {icon}
      </span>
    );
  }

  return (
    <div
      role="status"
      aria-label={label}
      className={[
        "flex flex-col items-center justify-center gap-3",
        fullScreen ? "min-h-dvh bg-background" : "py-10",
      ].join(" ")}
    >
      {icon}

      <span className="text-xs font-medium tracking-wide text-muted-text">
        {label}
      </span>
    </div>
  );
};

export default LoadingIndicator;
