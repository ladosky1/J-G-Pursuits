import { useState } from "react";
import type { FormEvent } from "react";
import {
  Button,
  Group,
  Modal,
  Select,
  Stack,
  TextInput,
} from "@mantine/core";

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

const CATEGORY_TYPES: {
  value: OpportunityType;
  label: string;
}[] = [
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

    const [categoryType, setCategoryType] =
    useState<OpportunityType>(
        categoryToEdit?.type ?? initialType,
    );

  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();

  const isSaving =
    createCategory.isPending || updateCategory.isPending;

  const handleClose = () => {
    if (isSaving) return;
    onClose();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = categoryName.trim();

    if (!name) return;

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
      {
        name,
        type: categoryType,
      },
      {
        onSuccess: onClose,
        onError: onMutationError,
      },
    );
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={categoryToEdit ? "Rename category" : "Create category"}
      centered
    >
      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          <TextInput
            label="Category name"
            placeholder="e.g. Frontend Development"
            value={categoryName}
            onChange={(event) =>
              setCategoryName(event.currentTarget.value)
            }
            required
            autoFocus
          />

          <Select
            label="Category type"
            data={CATEGORY_TYPES}
            value={categoryType}
            onChange={(value) => {
              if (value === "job" || value === "gig") {
                setCategoryType(value);
              }
            }}
            disabled={Boolean(categoryToEdit)}
            allowDeselect={false}
          />

          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={handleClose}
              disabled={isSaving}
            >
              Cancel
            </Button>

            <Button type="submit" loading={isSaving}>
              {categoryToEdit ? "Save changes" : "Create category"}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
};

export default CategoryFormModal;
