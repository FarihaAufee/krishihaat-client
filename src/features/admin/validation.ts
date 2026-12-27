import type { AdminCategoryRecord, CropApiRecord } from "@/lib/krishihaat-api";

export const MAX_CATEGORY_NAME_LENGTH = 120;

export const validateCategoryDisplayName = (
  value: string,
  categories: AdminCategoryRecord[],
  currentKey?: string,
): string | null => {
  const trimmed = value.trim();

  if (!trimmed) {
    return "Enter a display name for the category.";
  }

  if (trimmed.length > MAX_CATEGORY_NAME_LENGTH) {
    return `Display name must be ${MAX_CATEGORY_NAME_LENGTH} characters or fewer.`;
  }

  const duplicate = categories.some(
    (category) =>
      category.key !== currentKey &&
      category.displayName.toLocaleLowerCase() === trimmed.toLocaleLowerCase(),
  );

  if (duplicate) {
    return "A category with this display name already exists.";
  }

  return null;
};

export const MAX_CROP_NAME_LENGTH = 120;
export const MAX_CROP_SEASON_LENGTH = 120;
export const MAX_CROP_IMAGE_LENGTH = 2048;
export const MAX_CROP_DESCRIPTION_LENGTH = 2000;

export type CropFormValues = {
  name: string;
  category: string;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
};

export type CropFormErrors = Partial<Record<keyof CropFormValues, string>>;

export const validateCropForm = (
  values: CropFormValues,
  crops: CropApiRecord[],
  categories: AdminCategoryRecord[],
  currentId?: string,
): CropFormErrors => {
  const errors: CropFormErrors = {};
  const name = values.name.trim();
  const category = values.category.trim();
  const image = values.image.trim();
  const season = values.season.trim();
  const description = values.description.trim();

  if (!name) errors.name = "Enter a crop name.";
  else if (name.length > MAX_CROP_NAME_LENGTH) errors.name = `Name must be ${MAX_CROP_NAME_LENGTH} characters or fewer.`;
  else if (crops.some((c) => c.id !== currentId && c.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    errors.name = "A crop with this name already exists.";
  }

  if (!category) errors.category = "Select a category.";
  else if (
    categories.length > 0 &&
    !categories.some((c) => c.isActive && c.displayName === category)
  ) {
    errors.category = "Select an active category.";
  }

  if (image.length > MAX_CROP_IMAGE_LENGTH) errors.image = `Image URL must be ${MAX_CROP_IMAGE_LENGTH} characters or fewer.`;
  if (season.length > MAX_CROP_SEASON_LENGTH) errors.season = `Season must be ${MAX_CROP_SEASON_LENGTH} characters or fewer.`;
  if (description.length > MAX_CROP_DESCRIPTION_LENGTH) errors.description = `Description must be ${MAX_CROP_DESCRIPTION_LENGTH} characters or fewer.`;

  return errors;
};
