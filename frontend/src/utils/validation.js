export const LIMITS = {
  titleMin: 3,
  titleMax: 200,
  descriptionMin: 10,
  descriptionMax: 20000,
  imageMaxMb: 2,
  imageTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
};

export function validateImage(file) {
  if (!LIMITS.imageTypes.includes(file.type)) return 'Only JPG, PNG, WEBP or GIF images are allowed';
  if (file.size > LIMITS.imageMaxMb * 1024 * 1024) return `Image must be ${LIMITS.imageMaxMb} MB or smaller`;
  return null;
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validatePostForm(values, hasExistingImage) {
  const errors = {};
  const title = values.title.trim();
  const description = values.description.trim();

  if (!title) errors.title = 'Title is required';
  else if (title.length < LIMITS.titleMin) errors.title = `Title must be at least ${LIMITS.titleMin} characters`;
  else if (title.length > LIMITS.titleMax) errors.title = `Title must be ${LIMITS.titleMax} characters or fewer`;

  if (!description) errors.description = 'Description is required';
  else if (description.length < LIMITS.descriptionMin)
    errors.description = `Description must be at least ${LIMITS.descriptionMin} characters`;
  else if (description.length > LIMITS.descriptionMax)
    errors.description = `Description must be ${LIMITS.descriptionMax.toLocaleString()} characters or fewer`;

  if (!values.publish_date) errors.publish_date = 'Publish date is required';
  else if (!isValidDate(values.publish_date)) errors.publish_date = 'Enter a valid publish date';

  if (values.image instanceof File) {
    const imageError = validateImage(values.image);
    if (imageError) errors.image = imageError;
  } else if (!hasExistingImage) {
    errors.image = 'Image is required';
  }

  return errors;
}
