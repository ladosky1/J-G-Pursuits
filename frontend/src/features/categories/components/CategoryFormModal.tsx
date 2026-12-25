import { useState, type FormEvent } from "react";
import { IconTag } from "@tabler/icons-react";

import Button from "../../../app/components/ui/Button";
import Input from "../../../app/components/ui/Input";
import Select from "../../../app/components/ui/Select";
import Modal from "../../../app/components/ui/Modal";

import {
  useCreateCategory,
  useUpdateCategory,
} from "../hooks/useCategories";

import type { Category } from "../types/categoryTypes";
import type { OpportunityType } from "../../opportunities/types/opportunityTypes";

interface CategoryFormModalProps {
  opened: boolean;
  categoryToEdit: Category | null;
  initialType: OpportunityType;
  onClose: () => void;
  onMutationError: (error: unknown) => void;
}

const CATEGORY_TYPES = [
  { value: "job", label: "Jobs" },
  { value: "gig", label: "Gigs" },
];

const CategoryFormModal = ({
  opened,
  categoryToEdit,
  initialType,
  onClose,
  onMutationError,
}: CategoryFormModalProps) => {
  const [categoryName, setCategoryName] = useState(
    categoryToEdit?.name ?? "",
  );
  const [categoryType, setCategoryType] = useState<OpportunityType>(
    categoryToEdit?.type ?? initialType,
  );

  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();

  const isSaving = createCategory.isPending || updateCategory.isPending;
  const isEditing = Boolean(categoryToEdit);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = categoryName.trim();
    if (!name) return;

    onMutationError(null);

    if (categoryToEdit) {
      updateCategory.mutate(
        {
          categoryId: categoryToEdit._id,
          payload: { name },
        },
        {
          onSuccess: onClose,
          onError: onMutationError,
        },
      );
      return;
    }

    createCategory.mutate(
      { name, type: categoryType },
      {
        onSuccess: onClose,
        onError: onMutationError,
      },
    );
  };

  return (
    <Modal
      opened={opened}
      onClose={() => {
        if (!isSaving) onClose();
      }}
      title={isEditing ? "Rename category" : "Create a category"}
      description={
        isEditing
          ? "Update the name of this category."
          : "Create a category to keep your opportunities organized."
      }
      size="sm"
      fitContent
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="category-form"
            loading={isSaving}
            disabled={!categoryName.trim()}
          >
            {isEditing ? "Save changes" : "Create category"}
          </Button>
        </div>
      }
    >
      <form id="category-form" onSubmit={handleSubmit} className="space-y-5">
        <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/60 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <IconTag size={19} />
          </div>
          <div>
            <p className="text-sm font-semibold text-primary-text">
              {isEditing ? "Category details" : "New category"}
            </p>
            <p className="mt-0.5 text-xs text-muted-text">
              {isEditing
                ? "Your existing opportunities will keep this category."
                : "Choose a clear name that's easy to recognize."}
            </p>
          </div>
        </div>

        <Input
          label="Category name"
          placeholder="e.g. Frontend Development"
          value={categoryName}
          onChange={(event) => setCategoryName(event.currentTarget.value)}
          required
          maxLength={50}
          autoFocus
          hint="Use a short, descriptive name."
        />

        <Select
          label="Category type"
          options={CATEGORY_TYPES}
          value={categoryType}
          onChange={(value) => {
            if (value === "job" || value === "gig") {
              setCategoryType(value);
            }
          }}
          disabled={isEditing}
          hint={
            isEditing
              ? "A category's type cannot be changed after creation."
              : "Choose whether this category is for jobs or gigs."
          }
        />
      </form>
    </Modal>
  );
};

export default CategoryFormModal;
