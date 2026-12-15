import { useId, type InputHTMLAttributes, type ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
  wrapperClassName?: string;
}

const Input = ({
  label,
  hint,
  error,
  leftIcon,
  rightElement,
  wrapperClassName = "",
  className = "",
  id,
  required,
  disabled,
  ...props
}: InputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const descriptionId = error
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined;

  return (
    <div className={`w-full min-w-0 ${wrapperClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-2 block text-sm font-semibold text-primary-text"
        >
          {label}
          {required && (
            <span className="ml-1 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div
        className={[
          "flex min-h-11 w-full items-center gap-3 rounded-xl border",
          "bg-background px-3.5",
          "transition-colors duration-150",
          error
            ? "border-danger focus-within:border-danger"
            : "border-border focus-within:border-brand",
          disabled ? "cursor-not-allowed opacity-60" : "",
        ].join(" ")}
      >
        {leftIcon && (
          <span className="shrink-0 text-muted-text" aria-hidden="true">
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={descriptionId}
          className={[
            "h-full min-w-0 flex-1 bg-transparent py-2.5",
            "text-sm text-primary-text outline-none ring-0",
            "focus:outline-none focus-visible:outline-none",
            "focus:ring-0 focus-visible:ring-0",
            "placeholder:text-muted-text",
            "disabled:cursor-not-allowed",
            className,
          ].join(" ")}
          {...props}
        />

        {rightElement && (
          <span className="shrink-0 text-secondary-text">
            {rightElement}
          </span>
        )}
      </div>

      {error ? (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="mt-1.5 text-xs font-medium text-danger"
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${inputId}-hint`}
          className="mt-1.5 text-xs text-muted-text"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export default Input;