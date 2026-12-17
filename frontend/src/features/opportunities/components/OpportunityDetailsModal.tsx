import {
  IconAlertCircle,
  IconBriefcase,
  IconCalendar,
  IconClock,
  IconExternalLink,
  IconLink,
  IconNotes,
  IconRefresh,
} from "@tabler/icons-react";

import Modal from "../../../app/components/ui/Modal";
import Button from "../../../app/components/ui/Button";
import Badge from "../../../app/components/ui/Badge";
import Card from "../../../app/components/ui/Card";

import { useOpportunity } from "../hooks/useOpportunities";
import {
  formatDate,
  formatStatus,
} from "../utils/opportunityFormatters";

import type { OpportunityStatus } from "../types/opportunityTypes";

interface OpportunityDetailsModalProps {
  opportunityId: string | null;
  opened: boolean;
  onClose: () => void;
}

const getStatusVariant = (
  status: OpportunityStatus,
): "neutral" | "success" | "warning" | "danger" | "info" => {
  switch (status) {
    case "accepted":
    case "completed":
      return "success";

    case "rejected":
    case "withdrawn":
    case "declined":
    case "cancelled":
      return "danger";

    case "interview":
    case "offer":
    case "negotiating":
    case "in_progress":
      return "warning";

    case "applied":
    case "contacted":
      return "info";

    default:
      return "neutral";
  }
};

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: string;
}) => (
  <div className="flex items-start justify-between gap-4 py-2.5">
    <span className="shrink-0 text-sm text-muted-text">
      {label}
    </span>

    <span className="min-w-0 text-right text-sm font-medium text-primary-text">
      {value}
    </span>
  </div>
);

const OpportunityDetailsModal = ({
  opportunityId,
  opened,
  onClose,
}: OpportunityDetailsModalProps) => {
  const {
    data: opportunity,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useOpportunity(opportunityId ?? "");

  const statusHistory = [...(opportunity?.statusHistory ?? [])].sort(
    (a, b) =>
      new Date(b.changedAt).getTime() -
      new Date(a.changedAt).getTime(),
  );

  const footer = (
    <div className="flex justify-end">
      <Button
        variant="outline"
        onClick={onClose}
        className="w-full sm:w-auto"
      >
        Close
      </Button>
    </div>
  );

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Opportunity details"
      description="Review the information and progress for this opportunity."
      size="lg"
      footer={footer}
    >
      {isPending ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3">
          <span
            aria-hidden="true"
            className="h-8 w-8 animate-spin rounded-full border-2 border-brand/30 border-t-brand"
          />

          <p className="text-sm text-secondary-text">
            Loading opportunity details...
          </p>
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-xl border border-danger/30 bg-danger/10 px-5 py-8 text-center"
        >
          <IconAlertCircle
            size={28}
            className="text-danger"
          />

          <div>
            <h3 className="text-sm font-semibold text-primary-text">
              Unable to load opportunity
            </h3>

            <p className="mt-1 text-sm text-secondary-text">
              {error instanceof Error
                ? error.message
                : "Something went wrong. Please try again."}
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            loading={isFetching}
            leftIcon={<IconRefresh size={15} />}
          >
            Try again
          </Button>
        </div>
      ) : !opportunity ? (
        <div className="rounded-xl border border-border bg-background px-5 py-8 text-center">
          <p className="text-sm text-secondary-text">
            This opportunity could not be found.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {/* Opportunity heading */}
          <Card padding="md">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-elevated text-brand">
                <IconBriefcase size={21} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge
                    variant={opportunity.type === "job" ? "job" : "gig"}
                    size="sm"
                  >
                    {opportunity.type === "job" ? "Job" : "Gig"}
                  </Badge>

                  <Badge
                    variant={getStatusVariant(opportunity.status)}
                    size="sm"
                    dot
                  >
                    {formatStatus(opportunity.status)}
                  </Badge>
                </div>

                <h3 className="wrap-break-word text-lg font-bold text-primary-text">
                  {opportunity.title}
                </h3>

                <p className="mt-1 wrap-break-word text-sm text-secondary-text">
                  {opportunity.organizationName ||
                    "No organization specified"}
                </p>
              </div>
            </div>
          </Card>

          {/* Overview */}
          <section>
            <h3 className="mb-2 text-sm font-semibold text-primary-text">
              Overview
            </h3>

            <Card padding="sm">
              <div className="divide-y divide-border/70">
                <DetailRow
                  label="Category"
                  value={opportunity.category?.name || "Uncategorized"}
                />

                <DetailRow
                  label="Created"
                  value={formatDate(opportunity.createdAt)}
                />

                <DetailRow
                  label="Last status change"
                  value={formatDate(opportunity.statusChangedAt)}
                />

                {opportunity.appliedAt && (
                  <DetailRow
                    label="Applied"
                    value={formatDate(opportunity.appliedAt)}
                  />
                )}

                {opportunity.followUpAt && (
                  <DetailRow
                    label="Follow-up"
                    value={formatDate(opportunity.followUpAt)}
                  />
                )}
              </div>
            </Card>
          </section>

          {/* Opportunity link */}
          {opportunity.link && (
            <section>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary-text">
                <IconLink size={16} className="text-muted-text" />
                Opportunity link
              </h3>

              <Card padding="md">
                <a
                  href={opportunity.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center justify-between gap-3 text-sm font-medium text-brand transition-colors hover:text-brand-hover"
                >
                  <span className="min-w-0 break-all">
                    {opportunity.link}
                  </span>

                  <IconExternalLink
                    size={17}
                    className="shrink-0"
                  />
                </a>
              </Card>
            </section>
          )}

          {/* Notes */}
          {opportunity.notes && (
            <section>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary-text">
                <IconNotes size={16} className="text-muted-text" />
                Notes
              </h3>

              <Card padding="md">
                <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-secondary-text">
                  {opportunity.notes}
                </p>
              </Card>
            </section>
          )}

          {/* Status history */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <IconClock
                size={17}
                className="text-muted-text"
              />

              <h3 className="text-sm font-semibold text-primary-text">
                Status history
              </h3>
            </div>

            {statusHistory.length === 0 ? (
              <Card padding="md">
                <p className="text-sm text-muted-text">
                  No status history available.
                </p>
              </Card>
            ) : (
              <Card padding="md">
                <div className="relative flex flex-col gap-4">
                  {statusHistory.map((entry, index) => (
                    <div
                      key={`${entry.changedAt}-${index}`}
                      className="relative flex gap-3"
                    >
                      <div className="relative flex shrink-0 flex-col items-center">
                        <span className="mt-1.5 h-2.5 w-2.5 rounded-full border-2 border-brand bg-surface" />

                        {index !== statusHistory.length - 1 && (
                          <span className="absolute top-4 h-full w-px bg-border" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 pb-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p className="text-sm font-medium text-primary-text">
                            {entry.fromStatus
                              ? `${formatStatus(entry.fromStatus)} → ${formatStatus(entry.toStatus)}`
                              : `Created as ${formatStatus(entry.toStatus)}`}
                          </p>

                          <Badge
                            variant={getStatusVariant(entry.toStatus)}
                            size="sm"
                          >
                            {formatStatus(entry.toStatus)}
                          </Badge>
                        </div>

                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-text">
                          <IconCalendar size={13} />
                          {formatDate(entry.changedAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
};

export default OpportunityDetailsModal;
