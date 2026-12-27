import { Link, NavLink, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("cinebookUser") || "null");

  function logout() {
    localStorage.removeItem("cinebookToken");
    localStorage.removeItem("cinebookUser");
    navigate("/");
    window.location.reload();
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand">Cine<span>Book</span></Link>
      <nav>
        <NavLink to="/">Movies</NavLink>
        {user && <NavLink to="/my-bookings">My Bookings</NavLink>}
        {user ? (
          <button className="nav-button" onClick={logout}>Logout</button>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink className="nav-cta" to="/register">Create account</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
