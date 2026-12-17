
import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
  type SyntheticEvent,
  type MouseEvent,
} from "react";
import { IconX } from "@tabler/icons-react";

type ModalSize = "sm" | "md" | "lg";

interface ModalProps {
  opened: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: ModalSize;
  children: ReactNode;
  footer?: ReactNode;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  fitContent?: boolean;
}

const sizeStyles: Record<ModalSize, string> = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-2xl",
};

const Modal = ({
  opened,
  onClose,
  title,
  description,
  size = "md",
  children,
  footer,
  closeOnBackdrop = true,
  closeOnEscape = true,
  fitContent = false,
}: ModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (opened && !dialog.open) {
      dialog.showModal();
    } else if (!opened && dialog.open) {
      dialog.close();
    }
  }, [opened]);

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();

    if (closeOnEscape) {
      onClose();
    }
  };

  const handleBackdropClick = (
    event: MouseEvent<HTMLDialogElement>,
  ) => {
    if (
      closeOnBackdrop &&
      event.target === event.currentTarget
    ) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className={[
        "[&:not([open])]:hidden",
        "fixed inset-0 m-auto",
        fitContent
          ? "h-fit min-h-0 max-h-[calc(100dvh-2rem)]"
          : "h-[calc(100dvh-2rem)] max-h-190",
        "w-[calc(100%-1rem)] flex-col",
        "flex overflow-hidden rounded-2xl border border-border",
        "bg-surface p-0 text-primary-text shadow-2xl",
        "backdrop:bg-black/70 backdrop:backdrop-blur-[2px]",
        sizeStyles[size],
      ].join(" ")}
    >
      <header className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2
            id={titleId}
            className="text-base font-bold text-primary-text sm:text-lg"
          >
            {title}
          </h2>

          {description && (
            <p
              id={descriptionId}
              className="mt-1 text-xs leading-relaxed text-secondary-text sm:text-sm"
            >
              {description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-secondary-text transition-colors hover:bg-surface-elevated hover:text-primary-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <IconX size={19} />
        </button>
      </header>

      <div
        className={[
          "overflow-y-auto overscroll-contain p-4 sm:p-6",
          fitContent
            ? "max-h-[calc(100dvh-10rem)] flex-none"
            : "min-h-0 flex-1",
        ].join(" ")}
      >
        {children}
      </div>

      {footer && (
        <footer className="shrink-0 border-t border-border bg-surface px-4 py-3 sm:px-6 sm:py-4">
          {footer}
        </footer>
      )}
    </dialog>
  );
};

export default Modal;
