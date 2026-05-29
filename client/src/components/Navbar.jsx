import { Link, useNavigate, useLocation } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import "../styles/Navbar.css";

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActive = (path) => location.pathname === path ? "active" : "";

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link to="/">
          <h2>🚗 Car<span>Market</span></h2>
        </Link>
      </div>

      <div className="navbar-links">
        <Link to="/" className={isActive("/")}>
          Головна
        </Link>

        {user && (
          <>
            <Link to="/add-car" className={`nav-add ${isActive("/add-car")}`}>
              + Додати авто
            </Link>
            <Link to="/messages" className={`nav-messages ${isActive("/messages")}`}>
              💬 Повідомлення
            </Link>
            <Link to="/profile" className={`nav-profile ${isActive("/profile")}`}>
              👤 Профіль
            </Link>
          </>
        )}

        <div className="navbar-divider" />

        {!user ? (
          <>
            <Link to="/login" className={`nav-login ${isActive("/login")}`}>
              Вхід
            </Link>
            <Link to="/register" className={`nav-register ${isActive("/register")}`}>
              Реєстрація
            </Link>
          </>
        ) : (
          <>
            <span className="user-name">{user.name}</span>
            <button className="logout-btn" onClick={handleLogout}>
              Вийти
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;