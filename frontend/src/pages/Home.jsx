import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPosts } from '../api/posts.js';
import PostCard from '../components/PostCard.jsx';
import './Home.css';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState('loading'); 
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  async function load() {
    try {
      setPosts(await getPosts());
      setStatus('ready');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }, [posts, query]);

  const [featured, ...rest] = filtered;
  const searching = query.trim().length > 0;

  return (
    <>
      <section className="masthead">
        <div>
          <p className="eyebrow">The journal</p>
          <h1 className="masthead__title">Stories, notes &amp; ideas</h1>
          <p className="masthead__lead">
            {status === 'ready'
              ? `${posts.length} ${posts.length === 1 ? 'post' : 'posts'} published`
              : 'Write, edit and manage every post in one place.'}
          </p>
        </div>
        {posts.length > 0 && (
          <label className="search">
            <span className="visually-hidden">Search posts</span>
            <input
              type="search"
              placeholder="Search posts…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        )}
      </section>

      {status === 'loading' && (
        <div className="grid" aria-busy="true" aria-label="Loading posts">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card card--skeleton">
              <div className="card__image skeleton" />
              <div className="card__body">
                <div className="skeleton skeleton--line" />
                <div className="skeleton skeleton--title" />
                <div className="skeleton skeleton--line" />
              </div>
            </div>
          ))}
        </div>
      )}

      {status === 'error' && (
        <div className="empty">
          <h2>Couldn’t load posts</h2>
          <p>{error}</p>
          <button
            className="btn btn--primary"
            onClick={() => {
              setStatus('loading');
              load();
            }}
          >
            Try again
          </button>
        </div>
      )}

      {status === 'ready' && posts.length === 0 && (
        <div className="empty">
          <h2>No posts yet</h2>
          <p>Your blog is empty. Write the first post to get started.</p>
          <Link to="/posts/new" className="btn btn--primary">
            Write your first post
          </Link>
        </div>
      )}

      {status === 'ready' && posts.length > 0 && filtered.length === 0 && (
        <div className="empty">
          <h2>No matches</h2>
          <p>No posts match “{query}”.</p>
          <button className="btn btn--ghost" onClick={() => setQuery('')}>
            Clear search
          </button>
        </div>
      )}

      {status === 'ready' && filtered.length > 0 && (
        <>
          {!searching && <PostCard post={featured} featured />}
          <div className="grid">
            {(searching ? filtered : rest).map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
