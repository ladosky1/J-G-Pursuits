
import { useState, type FormEvent } from "react";
import {
  IconAlertCircle,
  IconBriefcase,
  IconCalendar,
  IconCheck,
  IconCode,
  IconLink,
  IconNotes,
  IconPlus,
} from "@tabler/icons-react";

import Button from "../../../app/components/ui/Button";
import Input from "../../../app/components/ui/Input";
import Select from "../../../app/components/ui/Select";
import Modal from "../../../app/components/ui/Modal";

import { useCategories } from "../../categories/hooks/useCategories";
import { useCreateOpportunity } from "../hooks/useOpportunitiesMutation";

import type {
  CreateOpportunityRequest,
  GigStatus,
  JobStatus,
  OpportunityType,
} from "../types/opportunityTypes";

interface CreateOpportunityModalProps {
  opened: boolean;
  onClose: () => void;
}

const FORM_ID = "create-opportunity-form";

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

const CreateOpportunityModal = ({
  opened,
  onClose,
}: CreateOpportunityModalProps) => {
  const [type, setType] = useState<OpportunityType>("job");
  const [title, setTitle] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("saved");
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState("");
  const [followUpAt, setFollowUpAt] = useState("");

  const {
    data: categoriesData,
    isLoading: isCategoriesLoading,
  } = useCategories();

  const createOpportunity = useCreateOpportunity();

  const categories = (categoriesData?.categories ?? []).filter(
    (category) => category.type === type,
  );

  const statusOptions =
    type === "job" ? JOB_STATUSES : GIG_STATUSES;

  const resetForm = () => {
    setType("job");
    setTitle("");
    setOrganizationName("");
    setCategoryId(null);
    setStatus("saved");
    setLink("");
    setNotes("");
    setFollowUpAt("");
  };

  const handleClose = () => {
    if (createOpportunity.isPending) return;

    resetForm();
    createOpportunity.reset();
    onClose();
  };

  const handleTypeChange = (value: OpportunityType) => {
    setType(value);
    setCategoryId(null);
    setStatus(value === "job" ? "saved" : "lead");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) return;

    const payload: CreateOpportunityRequest = {
      type,
      title: trimmedTitle,
      categoryId: categoryId || null,
      status: status as JobStatus | GigStatus,
      ...(organizationName.trim()
        ? { organizationName: organizationName.trim() }
        : {}),
      ...(link.trim() ? { link: link.trim() } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
      followUpAt: followUpAt
        ? new Date(followUpAt).toISOString()
        : null,
    };

    createOpportunity.mutate(payload, {
      onSuccess: () => {
        resetForm();
        createOpportunity.reset();
        onClose();
      },
    });
  };

  const footer = (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button
        type="button"
        variant="outline"
        onClick={handleClose}
        disabled={createOpportunity.isPending}
        className="w-full sm:w-auto"
      >
        Cancel
      </Button>

      <Button
        type="submit"
        form={FORM_ID}
        loading={createOpportunity.isPending}
        disabled={!title.trim()}
        leftIcon={<IconPlus size={16} />}
        className="w-full sm:w-auto"
      >
        Add opportunity
      </Button>
    </div>
  );

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Add opportunity"
      description="Add a job or gig you're pursuing. You can update its details as things progress."
      size="lg"
      footer={footer}
      closeOnBackdrop={!createOpportunity.isPending}
      closeOnEscape={!createOpportunity.isPending}
    >
      <form
        id={FORM_ID}
        onSubmit={handleSubmit}
        className="flex flex-col gap-6"
      >
        {createOpportunity.isError && (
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
                Unable to create opportunity
              </p>

              <p className="mt-1 wrap-break-word">
                {createOpportunity.error instanceof Error
                  ? createOpportunity.error.message
                  : "Something went wrong. Please try again."}
              </p>
            </div>
          </div>
        )}

        {/* Opportunity type */}
        <section className="flex flex-col gap-3">
          <div>
            <h3 className="text-sm font-semibold text-primary-text">
              Opportunity type
            </h3>

            <p className="mt-1 text-xs text-muted-text">
              Choose what you want to keep track of.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(
              [
                {
                  value: "job",
                  label: "Job",
                  description: "Employment",
                  Icon: IconBriefcase,
                },
                {
                  value: "gig",
                  label: "Gig",
                  description: "Freelance work",
                  Icon: IconCode,
                },
              ] as const
            ).map(({ value, label, description, Icon }) => {
              const selected = type === value;

              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleTypeChange(value)}
                  className={`flex min-w-0 items-center gap-2.5 rounded-xl border p-3 text-left transition-colors sm:gap-3 sm:p-3.5 ${
                    selected
                      ? "border-brand bg-brand/10"
                      : "border-border bg-background hover:bg-surface-elevated"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${
                      selected
                        ? "bg-brand/15 text-brand"
                        : "bg-surface-elevated text-secondary-text"
                    }`}
                  >
                    <Icon size={19} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-primary-text">
                      {label}
                    </span>

                    <span className="mt-0.5 block truncate text-xs text-muted-text">
                      {description}
                    </span>
                  </span>

                  {selected && (
                    <IconCheck
                      size={17}
                      className="shrink-0 text-brand"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Basic information */}
        <section className="flex flex-col gap-4">
          <div className="border-b border-border/70 pb-2">
            <h3 className="text-sm font-semibold text-primary-text">
              Basic information
            </h3>
          </div>

          <Input
            label="Title"
            placeholder={
              type === "job"
                ? "e.g. Frontend Developer"
                : "e.g. Website redesign"
            }
            value={title}
            onChange={(event) =>
              setTitle(event.currentTarget.value)
            }
            required
            maxLength={150}
          />

          <Input
            label={type === "job" ? "Company" : "Client"}
            placeholder={
              type === "job"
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
                if (value) setStatus(value);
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
              These details are optional.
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
            hint="Set a date if you want to follow up on this opportunity."
          />

          <div className="w-full min-w-0">
            <label
              htmlFor="create-opportunity-notes"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary-text"
            >
              <IconNotes
                size={16}
                className="text-muted-text"
              />
              Notes
            </label>

            <textarea
              id="create-opportunity-notes"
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

export default CreateOpportunityModal;
