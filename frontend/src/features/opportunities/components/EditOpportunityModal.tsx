
import { useState, type FormEvent } from "react";
import {
  IconAlertCircle,
  IconCalendar,
  IconLink,
  IconNotes,
  IconPencil,
} from "@tabler/icons-react";

import Modal from "../../../app/components/ui/Modal";
import Button from "../../../app/components/ui/Button";
import Input from "../../../app/components/ui/Input";
import Select from "../../../app/components/ui/Select";

import { useCategories } from "../../categories/hooks/useCategories";
import { useUpdateOpportunity } from "../hooks/useOpportunitiesMutation";

import type {
  GigStatus,
  JobStatus,
  Opportunity,
} from "../types/opportunityTypes";

interface EditOpportunityModalProps {
  opportunity: Opportunity;
  opened: boolean;
  onClose: () => void;
}

const JOB_STATUSES: { value: JobStatus; label: string }[] = [
  { value: "saved", label: "Saved" },
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "withdrawn", label: "Withdrawn" },
];

const GIG_STATUSES: { value: GigStatus; label: string }[] = [
  { value: "lead", label: "Lead" },
  { value: "contacted", label: "Contacted" },
  { value: "negotiating", label: "Negotiating" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "declined", label: "Declined" },
  { value: "cancelled", label: "Cancelled" },
];

const toDateTimeLocal = (date: string | null): string => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const localDate = new Date(
    parsedDate.getTime() -
      parsedDate.getTimezoneOffset() * 60_000,
  );

  return localDate.toISOString().slice(0, 16);
};

const EditOpportunityModal = ({
  opportunity,
  opened,
  onClose,
}: EditOpportunityModalProps) => {
  if (!opened) {
    return (
      <Modal
        opened={false}
        onClose={onClose}
        title="Edit opportunity"
        description="Update the details and keep your opportunity information current."
        size="lg"
      >
        {null}
      </Modal>
    );
  }

  return (
    <EditOpportunityForm
      key={opportunity._id}
      opportunity={opportunity}
      opened={opened}
      onClose={onClose}
    />
  );
};

interface EditOpportunityFormProps {
  opportunity: Opportunity;
  opened: boolean;
  onClose: () => void;
}

const EditOpportunityForm = ({
  opportunity,
  opened,
  onClose,
}: EditOpportunityFormProps) => {
  const [title, setTitle] = useState(opportunity.title);
  const [organizationName, setOrganizationName] = useState(
    opportunity.organizationName ?? "",
  );
  const [categoryId, setCategoryId] = useState<string | null>(
    opportunity.category?._id ?? null,
  );
  const [status, setStatus] = useState<
    JobStatus | GigStatus
  >(opportunity.status);
  const [link, setLink] = useState(opportunity.link ?? "");
  const [notes, setNotes] = useState(opportunity.notes ?? "");
  const [followUpAt, setFollowUpAt] = useState(
    toDateTimeLocal(opportunity.followUpAt),
  );

  const {
    data: categoriesData,
    isLoading: isCategoriesLoading,
  } = useCategories();

  const updateOpportunity = useUpdateOpportunity();

  const categories = (categoriesData?.categories ?? []).filter(
    (category) => category.type === opportunity.type,
  );

  const statusOptions =
    opportunity.type === "job" ? JOB_STATUSES : GIG_STATUSES;

  const handleClose = () => {
    if (updateOpportunity.isPending) return;

    updateOpportunity.reset();
    onClose();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) return;

    updateOpportunity.mutate(
      {
        id: opportunity._id,
        payload: {
          title: trimmedTitle,
          organizationName: organizationName.trim() || null,
          categoryId,
          status,
          link: link.trim() || null,
          notes: notes.trim() || null,
          followUpAt: followUpAt
            ? new Date(followUpAt).toISOString()
            : null,
        },
      },
      {
        onSuccess: handleClose,
      },
    );
  };

  const footer = (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button
        type="button"
        variant="outline"
        onClick={handleClose}
        disabled={updateOpportunity.isPending}
        className="w-full sm:w-auto"
      >
        Cancel
      </Button>

      <Button
        type="submit"
        form="edit-opportunity-form"
        loading={updateOpportunity.isPending}
        disabled={!title.trim()}
        leftIcon={<IconPencil size={16} />}
        className="w-full sm:w-auto"
      >
        Save changes
      </Button>
    </div>
  );

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Edit opportunity"
      description="Update the details and keep your opportunity information current."
      size="lg"
      footer={footer}
      closeOnBackdrop={!updateOpportunity.isPending}
      closeOnEscape={!updateOpportunity.isPending}
    >
      <form
        id="edit-opportunity-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-6"
      >
        {updateOpportunity.isError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-sm text-danger"
          >
            <IconAlertCircle
              size={19}
              className="mt-0.5 shrink-0"
            />

            <div className="min-w-0">
              <p className="font-semibold">
                Unable to update opportunity
              </p>

              <p className="mt-1 wrap-break-word">
                {updateOpportunity.error instanceof Error
                  ? updateOpportunity.error.message
                  : "Something went wrong. Please try again."}
              </p>
            </div>
          </div>
        )}

        {/* Basic information */}
        <section className="flex flex-col gap-4">
          <div className="border-b border-border/70 pb-2">
            <h3 className="text-sm font-semibold text-primary-text">
              Basic information
            </h3>
          </div>

          <Input
            label="Title"
            placeholder="Opportunity title"
            value={title}
            onChange={(event) =>
              setTitle(event.currentTarget.value)
            }
            required
            maxLength={150}
          />

          <Input
            label={
              opportunity.type === "job" ? "Company" : "Client"
            }
            placeholder={
              opportunity.type === "job"
                ? "Company name"
                : "Client or organization name"
            }
            value={organizationName}
            onChange={(event) =>
              setOrganizationName(event.currentTarget.value)
            }
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Category"
              placeholder={
                isCategoriesLoading
                  ? "Loading categories..."
                  : "Select a category"
              }
              value={categoryId}
              onChange={setCategoryId}
              options={categories.map((category) => ({
                value: category._id,
                label: category.name,
              }))}
              disabled={isCategoriesLoading}
            />

            <Select
              label="Status"
              value={status}
              onChange={(value) => {
                if (value) {
                  setStatus(value as JobStatus | GigStatus);
                }
              }}
              options={statusOptions.map((option) => ({
                value: option.value,
                label: option.label,
              }))}
            />
          </div>
        </section>

        {/* Additional information */}
        <section className="flex flex-col gap-4">
          <div className="border-b border-border/70 pb-2">
            <h3 className="text-sm font-semibold text-primary-text">
              Additional information
            </h3>

            <p className="mt-1 text-xs text-muted-text">
              Update links, follow-up dates and notes.
            </p>
          </div>

          <Input
            label="Opportunity link"
            placeholder="https://..."
            leftIcon={<IconLink size={17} />}
            value={link}
            onChange={(event) =>
              setLink(event.currentTarget.value)
            }
            type="url"
          />

          <Input
            label="Follow-up date and time"
            leftIcon={<IconCalendar size={17} />}
            type="datetime-local"
            value={followUpAt}
            onChange={(event) =>
              setFollowUpAt(event.currentTarget.value)
            }
          />

          <div className="w-full min-w-0">
            <label
              htmlFor="edit-opportunity-notes"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary-text"
            >
              <IconNotes
                size={16}
                className="text-muted-text"
              />
              Notes
            </label>

            <textarea
              id="edit-opportunity-notes"
              placeholder="Add useful details about this opportunity..."
              value={notes}
              onChange={(event) =>
                setNotes(event.currentTarget.value)
              }
              rows={4}
              className="w-full resize-y rounded-xl border border-border bg-background px-3.5 py-3 text-sm text-primary-text outline-none transition-colors placeholder:text-muted-text focus:border-brand focus-visible:outline-none"
            />
          </div>
        </section>
      </form>
    </Modal>
  );
};

export default EditOpportunityModal;
