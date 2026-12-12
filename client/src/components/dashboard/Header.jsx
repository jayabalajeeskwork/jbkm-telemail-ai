import { useAuth } from "../../context/AuthContext";
import "./Header.css";

function Header() {
  const { user, logout } = useAuth();

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <h2>Overview</h2>
        <p>{today}</p>
      </div>

      <div className="header-right">
        <div className="header-user">
          <div className="user-avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="user-details">
            <h4>{user?.name || "User"}</h4>
            <span>{user?.email}</span>
          </div>
        </div>

        <button className="header-logout" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Header;
