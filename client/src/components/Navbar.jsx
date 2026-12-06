import { Link, useLocation, useNavigate } from "react-router-dom";
import { api, clearLogin, isLoggedIn } from "../api.js";

export default function Navbar() {
  // useLocation makes the navbar update every time the page changes (after login / logout)
  useLocation();
  const navigate = useNavigate();
  const loggedIn = isLoggedIn();

  const handleLogout = async () => {
    try {
      await api("/auth/logout", { method: "POST", auth: true });
    } catch {
      // even if the request fails, we still remove the tokens from this browser
    }
    clearLogin();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">Saraha</Link>
      <div className="nav-links">
        {loggedIn ? (
          <>
            <Link to="/messages">Messages</Link>
            <Link to="/profile">Profile</Link>
            <button className="link-button" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
