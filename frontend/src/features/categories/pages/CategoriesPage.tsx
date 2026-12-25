import { useState } from "react";
import {
  IconAlertCircle,
  IconBriefcase,
  IconChevronRight,
  IconPencil,
  IconPlus,
  IconTag,
  IconTrash,
} from "@tabler/icons-react";

import Button from "../../../app/components/ui/Button";
import Card from "../../../app/components/ui/Card";
import Badge from "../../../app/components/ui/Badge";
import Modal from "../../../app/components/ui/Modal";

import {
  useCategories,
  useDeleteCategory,
} from "../hooks/useCategories";

import CategoryFormModal from "../components/CategoryFormModal";

import type { Category } from "../types/categoryTypes";
import type { OpportunityType } from "../../opportunities/types/opportunityTypes";

const CategoriesPage = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [initialCategoryType, setInitialCategoryType] =
    useState<OpportunityType>("job");
  const [formMutationError, setFormMutationError] = useState<unknown>(null);

  const { data, isLoading, isError, error, refetch } = useCategories();
  const deleteCategory = useDeleteCategory();

  const categories = data?.categories ?? [];
  const jobs = categories.filter((category) => category.type === "job");
  const gigs = categories.filter((category) => category.type === "gig");

  const openCreateModal = (type: OpportunityType = "job") => {
    setCategoryToEdit(null);
    setInitialCategoryType(type);
    setFormMutationError(null);
    setIsFormOpen(true);
  };

  const openEditModal = (category: Category) => {
    setCategoryToEdit(category);
    setFormMutationError(null);
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setCategoryToEdit(null);
  };

  const handleDelete = () => {
    if (!categoryToDelete) return;

    deleteCategory.mutate(categoryToDelete._id, {
      onSuccess: () => setCategoryToDelete(null),
    });
  };

  const mutationError = formMutationError || deleteCategory.error;

  const renderCategorySection = (
    title: string,
    description: string,
    type: OpportunityType,
    sectionCategories: Category[],
  ) => (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              type === "job"
                ? "bg-job/10 text-job"
                : "bg-gig/10 text-gig"
            }`}
          >
            <IconBriefcase size={19} stroke={1.7} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-primary-text sm:text-base">
                {title}
              </h2>
              <Badge variant={type} size="sm">
                {sectionCategories.length}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-muted-text">{description}</p>
          </div>
        </div>

        <Button
          size="sm"
          variant="outline"
          leftIcon={<IconPlus size={15} />}
          onClick={() => openCreateModal(type)}
          className="shrink-0"
        >
          <span className="hidden sm:inline">Add category</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      {sectionCategories.length === 0 ? (
        <div className="flex flex-col items-center px-5 py-10 text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-surface-elevated text-muted-text">
            <IconTag size={20} />
          </div>
          <p className="text-sm font-semibold text-primary-text">
            No {title.toLowerCase()} yet
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-text">
            Create categories to group and organize your {type === "job" ? "job applications" : "gigs"}.
          </p>
          <button
            type="button"
            onClick={() => openCreateModal(type)}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand transition-colors hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            <IconPlus size={15} />
            Create your first category
          </button>
        </div>
      ) : (
        <div className="divide-y divide-border/60">
          {sectionCategories.map((category) => (
            <div
              key={category._id}
              className="group flex min-w-0 items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface-elevated/40 sm:px-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-elevated text-secondary-text">
                  <IconTag size={17} stroke={1.7} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-primary-text">
                    {category.name}
                  </p>
                  {category.isDefault ? (
                    <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-text">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      Default category
                    </span>
                  ) : (
                    <span className="mt-0.5 block text-[11px] text-muted-text">
                      Custom category
                    </span>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {category.isDefault ? (
                  <Badge variant="neutral" size="sm">
                    Protected
                  </Badge>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => openEditModal(category)}
                      aria-label={`Rename ${category.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary-text transition-colors hover:bg-surface-elevated hover:text-primary-text focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      <IconPencil size={17} stroke={1.8} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteCategory.reset();
                        setCategoryToDelete(category);
                      }}
                      aria-label={`Delete ${category.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-text transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-2 focus-visible:outline-danger"
                    >
                      <IconTrash size={17} stroke={1.8} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-primary-text sm:text-2xl">
              Categories
            </h1>
            {!isLoading && !isError && (
              <Badge variant="neutral">{categories.length} total</Badge>
            )}
          </div>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-secondary-text">
            Organize your opportunities into meaningful groups. Keep your job
            applications and gigs easier to manage.
          </p>
        </div>

        <Button
          leftIcon={<IconPlus size={17} />}
          onClick={() => openCreateModal()}
          className="w-full sm:w-auto"
        >
          Add category
        </Button>
      </div>

      {!isLoading && !isError && (
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <Card padding="sm" className="flex items-center gap-3 sm:p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-job/10 text-job">
              <IconBriefcase size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-bold tabular-nums text-primary-text">
                {jobs.length}
              </p>
              <p className="truncate text-xs text-muted-text">Job categories</p>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-3 sm:p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gig/10 text-gig">
              <IconTag size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-bold tabular-nums text-primary-text">
                {gigs.length}
              </p>
              <p className="truncate text-xs text-muted-text">Gig categories</p>
            </div>
          </Card>
        </div>
      )}

      {mutationError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-danger/30 bg-danger/5 p-4"
        >
          <IconAlertCircle size={19} className="mt-0.5 shrink-0 text-danger" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-primary-text">
              Category action failed
            </p>
            <p className="mt-1 text-xs leading-relaxed text-secondary-text">
              {mutationError instanceof Error
                ? mutationError.message
                : "Something went wrong. Please try again."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setFormMutationError(null);
              deleteCategory.reset();
            }}
            className="text-xs font-semibold text-secondary-text hover:text-primary-text"
          >
            Dismiss
          </button>
        </div>
      )}

      {isLoading && (
        <div className="space-y-4">
          {[1, 2].map((section) => (
            <Card key={section} padding="none" className="overflow-hidden">
              <div className="flex items-center gap-3 border-b border-border/70 p-5">
                <div className="h-10 w-10 animate-pulse rounded-xl bg-surface-elevated" />
                <div className="space-y-2">
                  <div className="h-3 w-32 animate-pulse rounded bg-surface-elevated" />
                  <div className="h-2.5 w-44 animate-pulse rounded bg-surface-elevated" />
                </div>
              </div>
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex items-center gap-3 border-b border-border/50 px-5 py-4 last:border-0">
                  <div className="h-9 w-9 animate-pulse rounded-lg bg-surface-elevated" />
                  <div className="h-3 w-36 animate-pulse rounded bg-surface-elevated" />
                </div>
              ))}
            </Card>
          ))}
        </div>
      )}

      {isError && (
        <Card padding="lg" className="border-danger/30">
          <div className="flex items-start gap-3">
            <IconAlertCircle size={21} className="mt-0.5 shrink-0 text-danger" />
            <div>
              <h2 className="text-sm font-semibold text-primary-text">
                Unable to load categories
              </h2>
              <p className="mt-1 text-sm text-secondary-text">
                {error instanceof Error
                  ? error.message
                  : "Something went wrong while fetching categories."}
              </p>
              <Button
                size="sm"
                variant="outline"
                className="mt-4"
                onClick={() => void refetch()}
              >
                Try again
                <IconChevronRight size={15} />
              </Button>
            </div>
          </div>
        </Card>
      )}

      {!isLoading && !isError && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {renderCategorySection(
            "Job categories",
            "Organize your job applications.",
            "job",
            jobs,
          )}
          {renderCategorySection(
            "Gig categories",
            "Organize your freelance work and gigs.",
            "gig",
            gigs,
          )}
        </div>
      )}

      <CategoryFormModal
        key={`${categoryToEdit?._id ?? "new"}-${initialCategoryType}`}
        opened={isFormOpen}
        categoryToEdit={categoryToEdit}
        initialType={initialCategoryType}
        onClose={closeFormModal}
        onMutationError={setFormMutationError}
      />

      <Modal
        opened={Boolean(categoryToDelete)}
        onClose={() => {
          if (!deleteCategory.isPending) setCategoryToDelete(null);
        }}
        title="Delete category?"
        description="This action cannot be undone."
        size="sm"
        fitContent
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setCategoryToDelete(null)}
              disabled={deleteCategory.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              loading={deleteCategory.isPending}
              leftIcon={<IconTrash size={16} />}
            >
              Delete category
            </Button>
          </div>
        }
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger/10 text-danger">
            <IconTrash size={19} />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-primary-text">
              Are you sure you want to delete{" "}
              <span className="font-bold">{categoryToDelete?.name}</span>?
            </p>
            <p className="mt-2 text-xs leading-relaxed text-secondary-text">
              Opportunities using this category will be reassigned to the
              default Others category.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CategoriesPage;
