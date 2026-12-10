import { removeImage } from './upload.js';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value) {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function validatePost({ requireImage }) {
  return async (req, res, next) => {
    const title = (req.body.title ?? '').trim();
    const description = (req.body.description ?? '').trim();
    const publishDate = (req.body.publish_date ?? '').trim();
    const errors = {};

    if (!title) errors.title = 'Title is required';
    else if (title.length < 3) errors.title = 'Title must be at least 3 characters';
    else if (title.length > 200) errors.title = 'Title must be 200 characters or fewer';

    if (!description) errors.description = 'Description is required';
    else if (description.length < 10) errors.description = 'Description must be at least 10 characters';
    else if (description.length > 20000) errors.description = 'Description must be 20,000 characters or fewer';

    if (!publishDate) errors.publish_date = 'Publish date is required';
    else if (!isValidDate(publishDate)) errors.publish_date = 'Publish date must be a valid date (YYYY-MM-DD)';

    if (requireImage && !req.file) errors.image = 'Image is required';

    if (Object.keys(errors).length > 0) {
      if (req.file) await removeImage(req.file.filename);
      return res.status(422).json({ success: false, message: 'Validation failed', errors });
    }

    req.validated = { title, description, publish_date: publishDate };
    next();
  };
}
