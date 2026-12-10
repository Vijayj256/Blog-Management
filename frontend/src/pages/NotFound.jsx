import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="empty">
      <p className="eyebrow">404</p>
      <h2>Not found</h2>
      <p>The page you’re looking for doesn’t exist</p>
      <Link to="/" className="btn btn--primary">
        Back to all posts
      </Link>
    </div>
  );
}
