import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  IconAlertCircle,
  IconBell,
  IconCalendar,
  IconChevronLeft,
  IconChevronRight,
  IconSearch,
} from "@tabler/icons-react";

import Button from "../../../app/components/ui/Button";
import Card from "../../../app/components/ui/Card";
import Badge from "../../../app/components/ui/Badge";
import Input from "../../../app/components/ui/Input";
import Select from "../../../app/components/ui/Select";

import { useReminders } from "../hooks/useReminders";
import OpportunityDetailsModal from "../components/OpportunityDetailsModal";

import type {
  OpportunityType,
  ReminderStatus,
} from "../types/opportunityTypes";

const PAGE_SIZE = 10;

const REMINDER_TABS: {
  value: ReminderStatus;
  label: string;
}[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "due", label: "Due today" },
  { value: "overdue", label: "Overdue" },
  { value: "sent", label: "Sent" },
];

const TYPE_OPTIONS = [
  { value: "job", label: "Jobs" },
  { value: "gig", label: "Gigs" },
];

const formatDateTime = (date: string | null | undefined) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getReminderVariant = (
  status: ReminderStatus,
): "info" | "warning" | "danger" | "success" => {
  switch (status) {
    case "due":
      return "warning";
    case "overdue":
      return "danger";
    case "sent":
      return "success";
    default:
      return "info";
  }
};

const RemindersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedOpportunityId, setSelectedOpportunityId] =
    useState<string | null>(null);

  const requestedStatus = searchParams.get("status");

  const activeStatus: ReminderStatus = REMINDER_TABS.some(
    (tab) => tab.value === requestedStatus,
  )
    ? (requestedStatus as ReminderStatus)
    : "upcoming";

  const requestedType = searchParams.get("type");

  const activeType: OpportunityType | null =
    requestedType === "job" || requestedType === "gig"
      ? requestedType
      : null;

  const searchValue = searchParams.get("search") ?? "";
  const [debouncedSearch, setDebouncedSearch] = useState(searchValue);

  const requestedPage = Number(searchParams.get("page"));

  const activePage =
    Number.isInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchValue);
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [searchValue]);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useReminders({
    status: activeStatus,
    ...(activeType ? { type: activeType } : {}),
    ...(debouncedSearch.trim()
      ? { search: debouncedSearch.trim() }
      : {}),
    page: activePage,
    limit: PAGE_SIZE,
  });

  const updateParams = (
    updates: Record<string, string | null>,
  ) => {
    const nextParams = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        nextParams.set(key, value);
      } else {
        nextParams.delete(key);
      }
    });

    setSearchParams(nextParams, { replace: true });
  };

  const handleStatusChange = (status: ReminderStatus) => {
    updateParams({
      status: status === "upcoming" ? null : status,
      page: null,
    });
  };

  const handleTypeChange = (value: string | null) => {
    updateParams({
      type: value,
      page: null,
    });
  };

  const handleSearchChange = (value: string) => {
    updateParams({
      search: value.trim() ? value : null,
      page: null,
    });
  };

  const handlePageChange = (page: number) => {
    updateParams({
      page: page === 1 ? null : String(page),
    });
  };

  const reminders = data?.reminders ?? [];
  const pagination = data?.pagination;

  return (
    <>
      <div className="flex min-w-0 flex-col gap-6">
        {/* Page heading */}
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
            Stay on top of follow-ups
          </p>

          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-2xl font-extrabold tracking-tight text-primary-text sm:text-3xl">
                Reminders
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-secondary-text">
                Keep track of upcoming follow-ups and reminder emails.
              </p>
            </div>

            {pagination && (
              <p className="shrink-0 text-sm text-muted-text">
                <span className="font-semibold text-primary-text">
                  {pagination.total}
                </span>{" "}
                {pagination.total === 1 ? "reminder" : "reminders"} tracked
              </p>
            )}
          </div>
        </section>

        {/* Status filters */}
        <section className="flex min-w-0 flex-col gap-4">
          <div
            role="tablist"
            aria-label="Filter reminders by status"
            className="flex min-w-0 gap-1 overflow-x-auto rounded-xl border border-border/80 bg-surface p-1"
          >
            {REMINDER_TABS.map((tab) => {
              const isActive = activeStatus === tab.value;

              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleStatusChange(tab.value)}
                  className={[
                    "min-h-10 shrink-0 rounded-lg px-3 text-xs font-semibold",
                    "transition-colors duration-150 sm:px-4 sm:text-sm",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                    isActive
                      ? "bg-brand text-background"
                      : "text-secondary-text hover:bg-surface-elevated hover:text-primary-text",
                  ].join(" ")}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search and type filter */}
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
            <Input
              placeholder="Search by title or organization..."
              leftIcon={<IconSearch size={17} />}
              value={searchValue}
              onChange={(event) =>
                handleSearchChange(event.currentTarget.value)
              }
              aria-label="Search reminders"
            />

            <Select
              value={activeType}
              onChange={handleTypeChange}
              options={TYPE_OPTIONS}
              placeholder="All opportunity types"
              aria-label="Filter by opportunity type"
            />
          </div>
        </section>

        {/* Loading state */}
        {isLoading && (
          <div className="flex flex-col gap-3" aria-label="Loading reminders">
            {Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} padding="lg">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-surface-elevated" />

                  <div className="min-w-0 flex-1">
                    <div className="h-4 w-2/5 animate-pulse rounded bg-surface-elevated" />
                    <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-surface-elevated" />
                    <div className="mt-4 h-3 w-1/2 animate-pulse rounded bg-surface-elevated" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Error state */}
        {isError && (
          <Card padding="lg" className="border-danger/30">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger/10 text-danger">
                <IconAlertCircle size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-primary-text">
                  Unable to load reminders
                </h3>

                <p className="mt-1 text-sm leading-relaxed text-secondary-text">
                  {error instanceof Error
                    ? error.message
                    : "Something went wrong while fetching reminders."}
                </p>

                <Button
                  variant="outline"
                  size="sm"
                  loading={isFetching}
                  onClick={() => void refetch()}
                  className="mt-4"
                >
                  Try again
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Reminder results */}
        {!isLoading && !isError && data && (
          <section className="flex min-w-0 flex-col gap-3">
            {reminders.length === 0 ? (
              <Card padding="lg">
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-elevated text-muted-text">
                    <IconBell size={23} />
                  </div>

                  <h3 className="mt-4 text-base font-semibold text-primary-text">
                    No reminders found
                  </h3>

                  <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted-text">
                    {activeStatus === "upcoming"
                      ? "You don't have any upcoming follow-ups. Set a follow-up date on an opportunity to see it here."
                      : `There are no ${activeStatus} reminders matching your current filters.`}
                  </p>
                </div>
              </Card>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-primary-text">
                    {activeStatus === "due"
                      ? "Due today"
                      : REMINDER_TABS.find(
                          (tab) => tab.value === activeStatus,
                        )?.label}{" "}
                    <span className="font-normal text-muted-text">
                      ({pagination?.total ?? reminders.length})
                    </span>
                  </p>

                  {isFetching && (
                    <span className="text-xs text-muted-text">
                      Updating...
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  {reminders.map((reminder) => (
                    <Card
                      key={reminder._id}
                      padding="md"
                      interactive
                      role="button"
                      tabIndex={0}
                      aria-label={`View details for ${reminder.title}`}
                      onClick={() =>
                        setSelectedOpportunityId(reminder._id)
                      }
                      onKeyDown={(event) => {
                        if (
                          event.key === "Enter" ||
                          event.key === " "
                        ) {
                          event.preventDefault();
                          setSelectedOpportunityId(reminder._id);
                        }
                      }}
                    >
                      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-elevated text-secondary-text">
                            <IconCalendar size={19} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-sm font-semibold text-primary-text sm:text-base">
                              {reminder.title}
                            </h3>

                            <p className="mt-1 truncate text-xs text-muted-text sm:text-sm">
                              {reminder.organizationName ||
                                "No organization specified"}
                            </p>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <Badge
                                variant={
                                  reminder.type === "job" ? "job" : "gig"
                                }
                                size="sm"
                              >
                                {reminder.type === "job" ? "Job" : "Gig"}
                              </Badge>

                              <Badge variant="neutral" size="sm">
                                {reminder.category?.name || "Uncategorized"}
                              </Badge>

                              <Badge
                                variant={getReminderVariant(activeStatus)}
                                size="sm"
                                dot
                              >
                                {activeStatus === "sent"
                                  ? "Email sent"
                                  : REMINDER_TABS.find(
                                      (tab) => tab.value === activeStatus,
                                    )?.label}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col gap-1 pl-[52px] sm:items-end sm:pl-0">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-text">
                            Follow-up
                          </span>

                          <span className="text-xs font-medium text-secondary-text sm:text-sm">
                            {formatDateTime(reminder.followUpAt)}
                          </span>

                          {activeStatus === "sent" &&
                            reminder.followUpEmailSentAt && (
                              <span className="mt-1 text-[11px] text-muted-text">
                                Sent{" "}
                                {formatDateTime(
                                  reminder.followUpEmailSentAt,
                                )}
                              </span>
                            )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-muted-text">
                      Page {pagination.page} of {pagination.totalPages}
                    </p>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<IconChevronLeft size={15} />}
                        disabled={!pagination.hasPreviousPage}
                        onClick={() =>
                          handlePageChange(activePage - 1)
                        }
                      >
                        Previous
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        rightIcon={<IconChevronRight size={15} />}
                        disabled={!pagination.hasNextPage}
                        onClick={() =>
                          handlePageChange(activePage + 1)
                        }
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        )}
      </div>

      <OpportunityDetailsModal
        opportunityId={selectedOpportunityId}
        opened={Boolean(selectedOpportunityId)}
        onClose={() => setSelectedOpportunityId(null)}
      />
    </>
  );
};

export default RemindersPage;
