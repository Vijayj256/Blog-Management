const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.success === false) {
    throw new ApiError(body.message || `Request failed (${res.status})`, res.status, body.errors);
  }
  return body;
}

function toFormData({ title, description, publish_date, image }) {
  const fd = new FormData();
  fd.append('title', title);
  fd.append('description', description);
  fd.append('publish_date', publish_date);
  if (image instanceof File) fd.append('image', image);
  return fd;
}

export const getPosts = () => 
  request('/posts')
.then((b) => b.data);

export const getPost = (id) => 
  request(`/posts/${id}`)
.then((b) => b.data);

export const createPost = (values) => 
  request('/posts', { method: 'POST', body: toFormData(values) })
.then((b) => b.data);

export const updatePost = (id, values) =>
  request(`/posts/${id}`, { method: 'PUT', body: toFormData(values) })
.then((b) => b.data);

export const deletePost = (id) => 
  request(`/posts/${id}`, { method: 'DELETE' });
