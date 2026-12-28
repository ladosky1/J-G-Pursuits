import {
  forwardRef,
  type HTMLAttributes,
} from "react";

type CardPadding = "none" | "sm" | "md" | "lg";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
  interactive?: boolean;
}

const paddingStyles: Record<CardPadding, string> = {
  none: "",
  sm: "p-3",
  md: "p-4 sm:p-5",
  lg: "p-5 sm:p-6",
};

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      children,
      padding = "md",
      interactive = false,
      className = "",
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        className={[
          "min-w-0 rounded-2xl border border-border/80",
          "bg-surface shadow-sm",
          paddingStyles[padding],
          interactive
            ? "motion-interactive hover:border-brand/30 hover:bg-surface-elevated"
            : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
        >
        {children}
      </div>
    );
  },
);

Card.displayName = "Card";

export default Card;
