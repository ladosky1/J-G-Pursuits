import { useState } from "react";
import type { KeyboardEvent } from "react";
import {
  IconAlertCircle,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";

import Card from "../../../app/components/ui/Card";
import Badge from "../../../app/components/ui/Badge";
import Button from "../../../app/components/ui/Button";
import Modal from "../../../app/components/ui/Modal";

import { useDeleteOpportunity } from "../hooks/useOpportunitiesMutation";
import EditOpportunityModal from "./EditOpportunityModal";
import OpportunityDetailsModal from "./OpportunityDetailsModal";
import { formatDate, formatStatus } from "../utils/opportunityFormatters";

import type {
  Opportunity,
  OpportunityStatus,
} from "../types/opportunityTypes";

interface OpportunityCardProps {
  opportunity: Opportunity;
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

const OpportunityCard = ({ opportunity }: OpportunityCardProps) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const deleteOpportunity = useDeleteOpportunity();

  const handleDelete = () => {
    deleteOpportunity.mutate(opportunity._id, {
      onSuccess: () => {
        setIsDeleteModalOpen(false);
        deleteOpportunity.reset();
      },
    });
  };

  const handleCloseDeleteModal = () => {
    if (deleteOpportunity.isPending) return;

    setIsDeleteModalOpen(false);
    deleteOpportunity.reset();
  };

  const handleCardKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setIsDetailsModalOpen(true);
    }
  };

  const deleteFooter = (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button
        variant="outline"
        onClick={handleCloseDeleteModal}
        disabled={deleteOpportunity.isPending}
        className="w-full sm:w-auto"
      >
        Cancel
      </Button>

      <Button
        variant="danger"
        onClick={handleDelete}
        loading={deleteOpportunity.isPending}
        leftIcon={<IconTrash size={16} />}
        className="w-full sm:w-auto"
      >
        Delete opportunity
      </Button>
    </div>
  );

  return (
    <>
      <Card
        padding="lg"
        role="group"
        aria-label={`${opportunity.title} opportunity`}
        tabIndex={0}
        onClick={() => setIsDetailsModalOpen(true)}
        onKeyDown={handleCardKeyDown}
        className="cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <div className="flex flex-col gap-4">
          {/* Opportunity heading and actions */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-bold text-primary-text">
                {opportunity.title}
              </h3>

              <p className="mt-1 truncate text-sm text-secondary-text">
                {opportunity.organizationName ||
                  "No organization specified"}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label={`Edit ${opportunity.title}`}
                onClick={(event) => {
                  event.stopPropagation();
                  setIsEditModalOpen(true);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary-text transition-colors hover:bg-surface-elevated hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <IconPencil size={17} />
              </button>

              <button
                type="button"
                aria-label={`Delete ${opportunity.title}`}
                onClick={(event) => {
                  event.stopPropagation();
                  deleteOpportunity.reset();
                  setIsDeleteModalOpen(true);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary-text transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
              >
                <IconTrash size={17} />
              </button>
            </div>
          </div>

          {/* Opportunity classification */}
          <div className="flex flex-wrap items-center gap-2">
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

            <Badge variant="neutral" size="sm">
              {opportunity.category?.name || "Uncategorized"}
            </Badge>
          </div>

          {/* Dates */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
            <p className="text-xs text-muted-text">
              Added {formatDate(opportunity.createdAt)}
            </p>

            {opportunity.followUpAt && (
              <p className="text-xs font-medium text-secondary-text">
                Follow-up: {formatDate(opportunity.followUpAt)}
              </p>
            )}
          </div>
        </div>
      </Card>

      <EditOpportunityModal
        opportunity={opportunity}
        opened={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />

      <OpportunityDetailsModal
        opportunityId={opportunity._id}
        opened={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
      />

      <Modal
        opened={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        title="Delete opportunity?"
        description="This action cannot be undone."
        size="sm"
        fitContent
        footer={deleteFooter}
        closeOnBackdrop={!deleteOpportunity.isPending}
        closeOnEscape={!deleteOpportunity.isPending}
      >
        <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-danger/10 text-danger">
            <IconAlertCircle size={22} />
          </div>

          <p className="min-w-0 flex-1 text-sm leading-relaxed text-secondary-text">
            Are you sure you want to delete{" "}
            <strong className="wrap-break-word text-primary-text">
              {opportunity.title}
            </strong>
            ? All associated opportunity information will no longer be
            available.
          </p>
        </div>

        {deleteOpportunity.isError && (
          <div
            role="alert"
            className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger"
          >
            {deleteOpportunity.error instanceof Error
              ? deleteOpportunity.error.message
              : "Unable to delete this opportunity. Please try again."}
          </div>
        )}
      </div>
      </Modal>
    </>
  );
};

export default OpportunityCard;
