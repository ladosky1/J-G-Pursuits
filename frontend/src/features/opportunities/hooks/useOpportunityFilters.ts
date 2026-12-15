import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useOpportunities } from "./useOpportunities";

import type {
  OpportunitySort,
  OpportunityStatus,
  OpportunityType,
} from "../types/opportunityTypes";

type TabValue = "all" | OpportunityType;

const JOB_STATUSES: OpportunityStatus[] = [
  "saved",
  "applied",
  "interview",
  "offer",
  "accepted",
  "rejected",
  "withdrawn",
];

const GIG_STATUSES: OpportunityStatus[] = [
  "lead",
  "contacted",
  "negotiating",
  "in_progress",
  "completed",
  "declined",
  "cancelled",
];

const SORT_OPTIONS: { value: OpportunitySort; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title_asc", label: "Title: A to Z" },
  { value: "title_desc", label: "Title: Z to A" },
];

const PAGE_SIZE = 10;

export const formatOpportunityLabel = (value: string) =>
  value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const useOpportunityFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedType = searchParams.get("type");

  const activeTab: TabValue =
    requestedType === "job" || requestedType === "gig"
      ? requestedType
      : "all";

  const searchValue = searchParams.get("search") ?? "";

  const [debouncedSearch, setDebouncedSearch] = useState(searchValue);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchValue);
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [searchValue]);

  const requestedStatus = searchParams.get("status");

  const availableStatuses =
    activeTab === "job"
      ? JOB_STATUSES
      : activeTab === "gig"
        ? GIG_STATUSES
        : [...JOB_STATUSES, ...GIG_STATUSES];

  const activeStatus = availableStatuses.includes(
    requestedStatus as OpportunityStatus,
  )
    ? (requestedStatus as OpportunityStatus)
    : null;

  const requestedSort = searchParams.get("sort");

  const activeSort: OpportunitySort = SORT_OPTIONS.some(
    (option) => option.value === requestedSort,
  )
    ? (requestedSort as OpportunitySort)
    : "newest";

  const requestedPage = Number(searchParams.get("page"));

  const activePage =
    Number.isInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const selectedCategoryId = searchParams.get("categoryId");

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useOpportunities({
    ...(activeTab !== "all" ? { type: activeTab } : {}),
    ...(activeStatus ? { status: activeStatus } : {}),
    ...(selectedCategoryId ? { categoryId: selectedCategoryId } : {}),
    ...(debouncedSearch.trim()
      ? { search: debouncedSearch.trim() }
      : {}),
    page: activePage,
    limit: PAGE_SIZE,
    sort: activeSort,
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

  const handleTabChange = (value: string | null) => {
    if (!value) return;

    updateParams({
      type: value === "all" ? null : value,
      status: null,
      categoryId: null,
      page: null,
    });
  };

  const handleSearchChange = (value: string) => {
    updateParams({
      search: value.trim() ? value : null,
      page: null,
    });
  };

  const handleStatusChange = (value: string | null) => {
    updateParams({
      status: value,
      page: null,
    });
  };

  const handleCategoryChange = (value: string | null) => {
    updateParams({
      categoryId: value,
      page: null,
    });
  };

  const handleSortChange = (value: string | null) => {
    updateParams({
      sort: value === "newest" || !value ? null : value,
      page: null,
    });
  };

  const handlePageChange = (page: number) => {
    updateParams({
      page: page === 1 ? null : String(page),
    });
  };

  return {
    activeTab,
    searchValue,
    activeStatus,
    activeSort,
    activePage,
    selectedCategoryId,
    availableStatuses,
    sortOptions: SORT_OPTIONS,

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
  };
};

export default useOpportunityFilters;
