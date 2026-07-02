import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-dot" />
        EventFlow
      </Link>

      <nav className="nav-links">
        <Link to="/">Explore</Link>
        {user?.role === "organizer" && (
          <>
            <Link to="/organizer/dashboard">Dashboard</Link>
            <Link to="/organizer/create-event">Create Event</Link>
            <Link to="/organizer/checkin">QR Check-in</Link>
          </>
        )}
        {user && <Link to="/my-bookings">My Bookings</Link>}
      </nav>

      <div className="nav-actions">
        {user ? (
          <>
            <span className="user-chip">{user.name} · {user.role}</span>
            <button className="btn btn-ghost" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link className="btn btn-ghost" to="/login">Login</Link>
            <Link className="btn btn-primary" to="/register">Sign Up</Link>
          </>
        )}
      </div>
    </header>
  );
};

export default Navbar;
