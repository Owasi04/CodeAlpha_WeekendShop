import { Link } from 'react-router-dom';

export default function Navbar({ cartCount, user, onLogout }) {
  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand">
          Corner Goods
        </Link>

        <nav className="nav-links">
          <Link to="/">Shop</Link>
          <Link to="/cart">Cart ({cartCount})</Link>
          {user ? (
            <>
              <Link to="/orders">Orders</Link>
              <span className="nav-user">Hi, {user.name}</span>
              <button type="button" className="link-btn" onClick={onLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
