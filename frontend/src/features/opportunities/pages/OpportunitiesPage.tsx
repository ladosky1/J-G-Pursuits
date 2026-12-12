import { useState } from "react";

import {
  Alert,
  Button,
  Center,
  Group,
  Loader,
  Pagination,
  Select,
  Stack,
  Tabs,
  Text,
  TextInput,
  Title,
} from "@mantine/core";

import {
  IconAlertCircle,
  IconBriefcase,
  IconPlus,
  IconSearch,
  IconDownload,
} from "@tabler/icons-react";

import { useCategories } from "../../categories/hooks/useCategories";

import OpportunityCard from "../components/OpportunityCard";
import CreateOpportunityModal from "../components/CreateOpportunityModal";

import useOpportunityFilters, {
  formatOpportunityLabel,
} from "../hooks/useOpportunityFilters";
import useExportOpportunities from "../hooks/useExportOpportunities";


const OpportunitiesPage = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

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
    (category) =>
      activeTab === "all" || category.type === activeTab,
  );

  const {
    exportOpportunities,
    isExporting,
    exportError,
  } = useExportOpportunities();

  return (
    <>
      <Stack gap="lg">
        <Group justify="space-between" align="center">
          <Stack gap={4}>
            <Title order={2}>Opportunities</Title>
            <Text size="sm" c="dimmed">
              Keep track of the jobs and gigs you're pursuing.
            </Text>
          </Stack>

          <Button
            variant="light"
            leftSection={<IconDownload size={16} />}
            onClick={exportOpportunities}
            loading={isExporting}
            disabled={isExporting}
          >
            Export CSV
          </Button>

          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => setIsCreateModalOpen(true)}
          >
            Add opportunity
          </Button>
        </Group>

        {exportError && (
          <Alert
            icon={<IconAlertCircle size={18} />}
            title="Export failed"
            color="red"
          >
            {exportError}
          </Alert>
        )}

        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tabs.List>
            <Tabs.Tab value="all">All</Tabs.Tab>
            <Tabs.Tab value="job">Jobs</Tabs.Tab>
            <Tabs.Tab value="gig">Gigs</Tabs.Tab>
          </Tabs.List>
        </Tabs>

        <Stack gap="sm">
          <TextInput
            placeholder="Search by title or organization..."
            leftSection={<IconSearch size={16} />}
            value={searchValue}
            onChange={(event) =>
              handleSearchChange(event.currentTarget.value)
            }
          />

          <Group grow align="flex-start">
            <Select
              placeholder="All statuses"
              clearable
              searchable
              value={activeStatus}
              onChange={handleStatusChange}
              data={availableStatuses.map((status) => ({
                value: status,
                label: formatOpportunityLabel(status),
              }))}
            />

            <Select
              placeholder="All categories"
              clearable
              searchable
              value={selectedCategoryId}
              onChange={handleCategoryChange}
              data={filteredCategories.map((category) => ({
                value: category._id,
                label: category.name,
              }))}
            />

            <Select
              value={activeSort}
              onChange={handleSortChange}
              data={sortOptions}
              allowDeselect={false}
            />
          </Group>
        </Stack>

        {isLoading && (
          <Center py="xl">
            <Loader color="brand" />
          </Center>
        )}

        {isError && (
          <Alert
            icon={<IconAlertCircle size={18} />}
            title="Unable to load opportunities"
            color="red"
          >
            <Stack gap="sm">
              <Text size="sm">
                {error instanceof Error
                  ? error.message
                  : "Something went wrong while fetching your opportunities."}
              </Text>

              <Text
                size="sm"
                fw={600}
                c="red"
                style={{ cursor: "pointer" }}
                onClick={() => void refetch()}
              >
                Try again
              </Text>
            </Stack>
          </Alert>
        )}

        {!isLoading && !isError && data && (
          <Stack gap="md">
            <Text size="sm" c="dimmed">
              {data.pagination.total}{" "}
              {data.pagination.total === 1
                ? "opportunity"
                : "opportunities"}
            </Text>

            {data.opportunities.length === 0 ? (
              <Center py={60}>
                <Stack align="center" gap="sm">
                  <IconBriefcase size={36} stroke={1.5} />

                  <Title order={4}>No opportunities found</Title>

                  <Text size="sm" c="dimmed" ta="center">
                    Try adjusting your search or filters.
                  </Text>
                </Stack>
              </Center>
            ) : (
              <>
                <Stack gap="sm">
                  {data.opportunities.map((opportunity) => (
                    <OpportunityCard
                      key={opportunity._id}
                      opportunity={opportunity}
                    />
                  ))}
                </Stack>

                {data.pagination.totalPages > 1 && (
                  <Group justify="center" mt="md">
                    <Pagination
                      value={activePage}
                      onChange={handlePageChange}
                      total={data.pagination.totalPages}
                    />
                  </Group>
                )}
              </>
            )}
          </Stack>
        )}
      </Stack>

      <CreateOpportunityModal
        opened={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </>
  );
};

export default OpportunitiesPage;
