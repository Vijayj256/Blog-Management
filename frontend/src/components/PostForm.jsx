import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LIMITS, validatePostForm } from '../utils/validation.js';
import { today } from '../utils/format.js';
import './PostForm.css';

export default function PostForm({ initialPost, onSubmit, submitLabel, cancelTo }) {
  const [values, setValues] = useState({
    title: initialPost?.title ?? '',
    description: initialPost?.description ?? '',
    publish_date: initialPost?.publish_date?.slice(0, 10) ?? today(),
    image: null,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const hasExistingImage = Boolean(initialPost?.image);
  const imageInput = useRef(null);

  let imageHelp = 'Choose a JPG, PNG, WEBP or GIF image (maximum 2 MB).';
  if (values.image) {
    imageHelp = `Selected: ${values.image.name}`;
  } else if (hasExistingImage) {
    imageHelp = 'Choose a new image only if you want to replace the current one.';
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setErrors({ ...errors, [name]: '' });
  }

  function handleImageChange(event) {
    const image = event.target.files[0] || null;
    setValues({ ...values, image });
    setErrors({ ...errors, image: '' });
  }

  function keepCurrentImage() {
    setValues({ ...values, image: null });
    setErrors({ ...errors, image: '' });
    imageInput.current.value = '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const validationErrors = validatePostForm(values, hasExistingImage);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSaving(true);
    try {
      await onSubmit({
        ...values,
        title: values.title.trim(),
        description: values.description.trim(),
      });
    } catch (error) {
      setErrors(error.errors || {});
      setFormError(error.message || 'Could not save the post');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="alert alert--error" role="alert">
          {formError}
        </div>
      )}

      <div className={`field ${errors.title ? 'field--error' : ''}`}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          name="title"
          type="text"
          value={values.title}
          maxLength={LIMITS.titleMax}
          placeholder="A clear, catchy headline"
          onChange={handleChange}
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title && <p className="field__error">{errors.title}</p>}
      </div>

      <div className={`field ${errors.description ? 'field--error' : ''}`}>
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={10}
          maxLength={LIMITS.descriptionMax}
          value={values.description}
          placeholder="Write your post..."
          onChange={handleChange}
          aria-invalid={Boolean(errors.description)}
        />
        {errors.description && <p className="field__error">{errors.description}</p>}
      </div>

      <div className={`field field--narrow ${errors.publish_date ? 'field--error' : ''}`}>
        <label htmlFor="publish_date">Publish date</label>
        <input
          id="publish_date"
          name="publish_date"
          type="date"
          value={values.publish_date}
          onChange={handleChange}
          aria-invalid={Boolean(errors.publish_date)}
        />
        {errors.publish_date && <p className="field__error">{errors.publish_date}</p>}
      </div>

      <div className={`field ${errors.image ? 'field--error' : ''}`}>
        <label htmlFor="image">Cover image</label>
        {initialPost?.image_url && (
          <img src={initialPost.image_url} alt="Current cover" className="form__image-preview" />
        )}
        <input
          ref={imageInput}
          id="image"
          name="image"
          type="file"
          accept={LIMITS.imageTypes.join(',')}
          onChange={handleImageChange}
          aria-invalid={Boolean(errors.image)}
        />
        <p className="hint">{imageHelp}</p>
        {values.image && hasExistingImage && (
          <button type="button" className="btn btn--link" onClick={keepCurrentImage}>
            Keep current image
          </button>
        )}
        {errors.image && <p className="field__error">{errors.image}</p>}
      </div>

      <div className="form__actions">
        <Link to={cancelTo} className="btn btn--ghost">
          Cancel
        </Link>
        <button type="submit" className="btn btn--primary" disabled={isSaving}>
          {isSaving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
