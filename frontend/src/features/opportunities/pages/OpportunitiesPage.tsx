import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  IconAdjustmentsHorizontal,
  IconAlertCircle,
  IconBriefcase,
  IconDownload,
  IconPlus,
  IconSearch,
  IconX,
} from "@tabler/icons-react";

import Button from "../../../app/components/ui/Button";
import Input from "../../../app/components/ui/Input";
import Select from "../../../app/components/ui/Select";
import Card from "../../../app/components/ui/Card";
import Badge from "../../../app/components/ui/Badge";

import { useCategories } from "../../categories/hooks/useCategories";

import OpportunityCard from "../components/OpportunityCard";
import CreateOpportunityModal from "../components/CreateOpportunityModal";

import useOpportunityFilters, {
  formatOpportunityLabel,
} from "../hooks/useOpportunityFilters";

import useExportOpportunities from "../hooks/useExportOpportunities";

const OpportunitiesPage = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const shouldOpenCreateOpportunity = (
    location.state as { openCreateOpportunity?: boolean } | null
  )?.openCreateOpportunity;

  useEffect(() => {
    if (!shouldOpenCreateOpportunity) return;

    setIsCreateModalOpen(true);

    navigate(
      `${location.pathname}${location.search}${location.hash}`,
      {
        replace: true,
        state: null,
      },
    );
  }, [
    shouldOpenCreateOpportunity,
    location.pathname,
    location.search,
    location.hash,
    navigate,
  ]);

  const {
    activeTab,
    searchValue,
    activeStatus,
    activeSort,
    activePage,
    selectedCategoryId,
    availableStatuses,
    sortOptions,
    data,
    isLoading,
    isError,
    error,
    refetch,
    handleTabChange,
    handleSearchChange,
    handleStatusChange,
    handleCategoryChange,
    handleSortChange,
    handlePageChange,
  } = useOpportunityFilters();

  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.categories ?? [];

  const filteredCategories = categories.filter(
    (category) => activeTab === "all" || category.type === activeTab,
  );

  const {
    exportOpportunities,
    isExporting,
    exportError,
  } = useExportOpportunities();

  const tabs = [
    { value: "all", label: "All opportunities" },
    { value: "job", label: "Jobs" },
    { value: "gig", label: "Gigs" },
  ];

  const filterControls = (
    <>
      <Select
        aria-label="Filter by status"
        placeholder="All statuses"
        value={activeStatus}
        onChange={handleStatusChange}
        options={availableStatuses.map((status) => ({
          value: status,
          label: formatOpportunityLabel(status),
        }))}
      />

      <Select
        aria-label="Filter by category"
        placeholder="All categories"
        value={selectedCategoryId}
        onChange={handleCategoryChange}
        options={filteredCategories.map((category) => ({
          value: category._id,
          label: category.name,
        }))}
      />

      <Select
        aria-label="Sort opportunities"
        value={activeSort}
        onChange={handleSortChange}
        options={sortOptions}
      />
    </>
  );

  return (
    <>
      <div className="flex flex-col gap-5 max-sm:gap-4">
        {/* Page heading and actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between max-sm:gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-extrabold tracking-tight text-primary-text max-sm:text-xl">
                Opportunities
              </h2>

              {data && (
                <Badge variant="neutral" size="sm">
                  {data.pagination.total}
                </Badge>
              )}
            </div>

            <p className="mt-1 text-sm text-secondary-text max-sm:mt-0.5 max-sm:text-xs">
              Keep track of the jobs and gigs you're pursuing.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Mobile: compact export icon */}
            <button
              type="button"
              aria-label="Export opportunities as CSV"
              title="Export CSV"
              onClick={exportOpportunities}
              disabled={isExporting}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-border text-secondary-text transition-colors hover:bg-surface-elevated hover:text-primary-text disabled:cursor-not-allowed disabled:opacity-50 sm:hidden"
            >
              <IconDownload size={18} />
            </button>

            {/* Desktop: labelled export button */}
            <div className="hidden sm:block">
              <Button
                variant="outline"
                size="md"
                leftIcon={<IconDownload size={16} />}
                onClick={exportOpportunities}
                loading={isExporting}
              >
                Export CSV
              </Button>
            </div>

            <Button
              size="md"
              leftIcon={<IconPlus size={16} />}
              onClick={() => setIsCreateModalOpen(true)}
              className="max-sm:min-h-10 max-sm:px-3 max-sm:text-sm"
            >
              <span className="hidden sm:inline">Add opportunity</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>
        </div>

        {/* Mobile search and filter toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <div className="min-w-0 flex-1">
            <Input
              placeholder="Search opportunities..."
              leftIcon={<IconSearch size={17} />}
              value={searchValue}
              onChange={(event) =>
                handleSearchChange(event.currentTarget.value)
              }
              aria-label="Search opportunities"
            />
          </div>

          <button
            type="button"
            aria-label={
              isMobileFiltersOpen ? "Close filters" : "Open filters"
            }
            aria-expanded={isMobileFiltersOpen}
            onClick={() => setIsMobileFiltersOpen((open) => !open)}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
              isMobileFiltersOpen
                ? "border-brand bg-brand/10 text-brand"
                : "border-border bg-surface text-secondary-text hover:bg-surface-elevated hover:text-primary-text"
            }`}
          >
            {isMobileFiltersOpen ? (
              <IconX size={19} />
            ) : (
              <IconAdjustmentsHorizontal size={19} />
            )}
          </button>
        </div>

        {/* Export error */}
        {exportError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger"
          >
            <IconAlertCircle size={19} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Export failed</p>
              <p className="mt-1">{exportError}</p>
            </div>
          </div>
        )}

        {/* Opportunity type tabs */}
        <div
          role="tablist"
          aria-label="Opportunity type"
          className="flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-full border border-border/80 bg-surface p-1 max-sm:gap-0.5"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.value;

            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.value)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 max-sm:px-3 max-sm:py-1.5 max-sm:text-xs ${
                  isActive
                    ? "bg-brand text-background shadow-sm"
                    : "text-secondary-text hover:bg-surface-elevated hover:text-primary-text"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Desktop search and filters */}
        <div className="hidden md:block">
          <Card padding="md">
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-[1.45fr_1fr_1fr_1fr] xl:items-center">
              <Input
                placeholder="Search by title or organization..."
                leftIcon={<IconSearch size={17} />}
                value={searchValue}
                onChange={(event) =>
                  handleSearchChange(event.currentTarget.value)
                }
                aria-label="Search opportunities"
              />

              {filterControls}
            </div>
          </Card>
        </div>

        {/* Mobile collapsible filters */}
        {isMobileFiltersOpen && (
          <div className="md:hidden">
            <Card padding="md">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-primary-text">
                    Filters
                  </h3>

                  <button
                    type="button"
                    aria-label="Close filters"
                    onClick={() => setIsMobileFiltersOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-text transition-colors hover:bg-surface-elevated hover:text-primary-text"
                  >
                    <IconX size={17} />
                  </button>
                </div>

                {filterControls}

                <p className="text-xs text-muted-text">
                  Changes are applied automatically.
                </p>
              </div>
            </Card>
          </div>
        )}

        {/* Loading state */}
        {isLoading && (
          <div
            className="grid grid-cols-1 gap-4 lg:grid-cols-2"
            aria-label="Loading opportunities"
            aria-busy="true"
          >
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-40 animate-pulse rounded-2xl border border-border bg-surface"
              />
            ))}
          </div>
        )}

        {/* Error state */}
        {isError && (
          <Card padding="lg">
            <div className="flex flex-col items-start gap-3">
              <div className="flex items-center gap-2 text-danger">
                <IconAlertCircle size={20} />
                <h3 className="font-bold">
                  Unable to load opportunities
                </h3>
              </div>

              <p className="text-sm text-secondary-text">
                {error instanceof Error
                  ? error.message
                  : "Something went wrong while fetching your opportunities."}
              </p>

              <Button
                variant="outline"
                size="sm"
                onClick={() => void refetch()}
              >
                Try again
              </Button>
            </div>
          </Card>
        )}

        {/* Results */}
        {!isLoading && !isError && data && (
          <div className="flex flex-col gap-4 max-sm:gap-3">
            <p className="text-sm text-secondary-text max-sm:text-xs">
              Showing{" "}
              <span className="font-semibold text-primary-text">
                {data.opportunities.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-primary-text">
                {data.pagination.total}
              </span>{" "}
              opportunities
            </p>

            {data.opportunities.length === 0 ? (
              <Card padding="lg">
                <div className="flex flex-col items-center gap-3 py-10 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                    <IconBriefcase size={28} stroke={1.6} />
                  </div>

                  <h3 className="text-lg font-bold">
                    No opportunities found
                  </h3>

                  <p className="max-w-sm text-sm leading-relaxed text-secondary-text">
                    No opportunities match your current search and filters.
                    Try adjusting them or create a new opportunity.
                  </p>

                  <Button
                    size="sm"
                    leftIcon={<IconPlus size={16} />}
                    onClick={() => setIsCreateModalOpen(true)}
                  >
                    Add opportunity
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {data.opportunities.map((opportunity) => (
                  <OpportunityCard
                    key={opportunity._id}
                    opportunity={opportunity}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {data.pagination.totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
                <p className="text-xs text-muted-text">
                  Page {activePage} of {data.pagination.totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!data.pagination.hasPreviousPage}
                    onClick={() => handlePageChange(activePage - 1)}
                  >
                    Previous
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!data.pagination.hasNextPage}
                    onClick={() => handlePageChange(activePage + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <CreateOpportunityModal
        opened={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </>
  );
};

export default OpportunitiesPage;