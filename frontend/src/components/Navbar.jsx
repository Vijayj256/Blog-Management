import { Link, NavLink } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="brand">
          <span className="brand__mark" aria-hidden="true" />
          BLOG MANAGER
        </Link>
        <nav className="navbar__links">
          <NavLink to="/" end className="navbar__link">
            All posts
          </NavLink>
          <Link to="/posts/new" className="btn btn--primary">
            + New post
          </Link>
        </nav>
      </div>
    </header>
  );
}
