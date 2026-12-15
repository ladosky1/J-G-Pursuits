import { useId, type SelectHTMLAttributes } from "react";
import { IconChevronDown } from "@tabler/icons-react";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps
  extends Omit<
    SelectHTMLAttributes<HTMLSelectElement>,
    "onChange" | "value"
  > {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  wrapperClassName?: string;
}

const Select = ({
  label,
  hint,
  error,
  options,
  value,
  onChange,
  placeholder,
  wrapperClassName = "",
  className = "",
  id,
  disabled,
  ...props
}: SelectProps) => {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  const descriptionId = error
    ? `${selectId}-error`
    : hint
      ? `${selectId}-hint`
      : undefined;

  return (
    <div className={`w-full min-w-0 ${wrapperClassName}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="mb-2 block text-sm font-semibold text-primary-text"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <select
          id={selectId}
          value={value ?? ""}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={descriptionId}
          onChange={(event) =>
            onChange(event.currentTarget.value || null)
          }
          className={[
            "min-h-11 w-full appearance-none rounded-xl border",
            "border-border bg-background py-2.5 pl-3.5 pr-10",
            "text-sm text-primary-text outline-none",
            "transition-colors focus:border-brand",
            "disabled:cursor-not-allowed disabled:opacity-60",
            className,
          ].join(" ")}
          {...props}
        >
          {placeholder && (
            <option value="">{placeholder}</option>
          )}

          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <IconChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-text"
        />
      </div>

      {error ? (
        <p
          id={`${selectId}-error`}
          role="alert"
          className="mt-1.5 text-xs font-medium text-danger"
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${selectId}-hint`}
          className="mt-1.5 text-xs text-muted-text"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export default Select;
