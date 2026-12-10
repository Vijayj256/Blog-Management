import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deletePost, getPost } from '../api/posts.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, readingTime } from '../utils/format.js';
import NotFound from './NotFound.jsx';
import './PostDetail.css';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const [post, setPost] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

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

  async function handleDelete() {
    setDeleting(true);
    try {
      await deletePost(id);
      notify('Post deleted');
      navigate('/');
    } catch (err) {
      notify(err.message, 'error');
      setDeleting(false);
      setConfirming(false);
    }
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
    <article className="post">
      <Link to="/" className="back">
        ← All posts
      </Link>

      <header className="post__header">
        <p className="meta">
          <time dateTime={post.publish_date}>{formatDate(post.publish_date)}</time>
          <span aria-hidden="true">·</span>
          {readingTime(post.description)}
        </p>
        <h1 className="post__title">{post.title}</h1>
        <div className="post__actions">
          <Link to={`/posts/${post.id}/edit`} className="btn btn--ghost">
            Edit
          </Link>
          <button className="btn btn--danger-ghost" onClick={() => setConfirming(true)}>
            Delete
          </button>
        </div>
      </header>

      <figure className="post__image">
        <img src={post.image_url} alt={post.title} />
      </figure>

      <div className="post__content">{post.description}</div>

      {post.updated_at !== post.created_at && (
        <p className="post__updated">Last edited {post.updated_at.slice(0, 16).replace('T', ' ')}</p>
      )}

      <ConfirmDialog
        open={confirming}
        title="Delete this post?"
        message={`“${post.title}” and its image will be removed permanently.`}
        confirmLabel="Delete post"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </article>
  );
}
