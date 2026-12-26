import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const close = () => setOpen(false);
  const handleLogout = () => {
    logout();
    close();
    navigate("/");
  };
  const linkClass = ({ isActive }) => "nav-link" + (isActive ? " active text-warning" : "");

  return (
    <nav className="navbar navbar-expand-lg border-bottom sticky-top bg-body">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/" onClick={close}>
          Gate<span className="text-warning">Pass</span>
        </Link>

        <button className="navbar-toggler" type="button" aria-label="Toggle menu" onClick={() => setOpen(!open)}>
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse ${open ? "show" : ""}`}>
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            <li className="nav-item">
              <NavLink end className={linkClass} to="/" onClick={close}>
                Events
              </NavLink>
            </li>

            {user?.role === "customer" && (
              <li className="nav-item">
                <NavLink className={linkClass} to="/my-bookings" onClick={close}>
                  My Bookings
                </NavLink>
              </li>
            )}

            {user?.role === "admin" && (
              <li className="nav-item">
                <NavLink className={linkClass} to="/admin" onClick={close}>
                  Dashboard
                </NavLink>
              </li>
            )}

            {user ? (
              <>
                <li className="nav-item">
                  <span className="navbar-text small">Hi, {user.name}</span>
                </li>
                <li className="nav-item">
                  <button className="btn btn-outline-warning btn-sm" onClick={handleLogout}>
                    Log out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <NavLink className={linkClass} to="/login" onClick={close}>
                    Log in
                  </NavLink>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-gate btn-sm" to="/register" onClick={close}>
                    Sign up
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
