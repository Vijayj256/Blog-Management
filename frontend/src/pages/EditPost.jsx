import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getPost, updatePost } from '../api/posts.js';
import PostForm from '../components/PostForm.jsx';
import { useToast } from '../context/ToastContext.jsx';
import NotFound from './NotFound.jsx';

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const [post, setPost] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    getPost(id)
      .then((data) => {
        setPost(data);
        setStatus('ready');
      })
      .catch((err) => {
        setError(err.message);
        setStatus(err.status === 404 || err.status === 400 ? 'missing' : 'error');
      });
  }, [id]);

  async function handleSubmit(values) {
    await updatePost(id, values);
    notify('Changes saved');
    navigate(`/posts/${id}`);
  }

  if (status === 'loading') return <p className="loading">Loading post…</p>;
  if (status === 'missing') return <NotFound message="This post doesn’t exist or was deleted." />;
  if (status === 'error')
    return (
      <div className="empty">
        <h2>Couldn’t load this post</h2>
        <p>{error}</p>
        <Link to="/" className="btn btn--ghost">
          Back to all posts
        </Link>
      </div>
    );

  return (
    <section className="page-narrow">
      <p className="eyebrow">Editing</p>
      <h1 className="page-title">Edit post</h1>
      <PostForm
        initialPost={post}
        onSubmit={handleSubmit}
        submitLabel="Save changes"
        cancelTo={`/posts/${id}`}
      />
    </section>
  );
}
