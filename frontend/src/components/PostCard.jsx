import { Link } from 'react-router-dom';
import { excerpt, formatDate, readingTime } from '../utils/format.js';
import './PostCard.css';

export default function PostCard({ post, featured = false }) {
  return (
    <article className={`card ${featured ? 'card--featured' : ''}`}>
      <Link to={`/posts/${post.id}`} className="card__image" tabIndex={-1} aria-hidden="true">
        <img src={post.image_url} alt="" loading="lazy" />
      </Link>
      <div className="card__body">
        <p className="meta">
          <time dateTime={post.publish_date}>{formatDate(post.publish_date)}</time>
          <span aria-hidden="true">·</span>
          {readingTime(post.description)}
        </p>
        <h2 className="card__title">
          <Link to={`/posts/${post.id}`}>{post.title}</Link>
        </h2>
        <p className="card__excerpt">{excerpt(post.description, featured ? 260 : 140)}</p>
        <Link to={`/posts/${post.id}`} className="card__more">
          Read post →
        </Link>
      </div>
    </article>
  );
}
