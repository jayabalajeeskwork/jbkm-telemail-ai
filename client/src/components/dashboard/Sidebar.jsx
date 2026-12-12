import { NavLink } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  const menus = [
    { name: "Overview", icon: "◫", path: "/dashboard" },
    { name: "Emails", icon: "✉", path: "/emails" },
    { name: "Deadlines", icon: "◷", path: "/deadlines" },
    { name: "Reminders", icon: "♧", path: "/reminders" },
    { name: "Telegram", icon: "➤", path: "/telegram" },
    { name: "Settings", icon: "⚙", path: "/settings" },
  ];

  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">J</div>
        <div>
          <h2>JBKM</h2>
          <span>TeleMail AI</span>
        </div>
      </div>

      <p className="sidebar-label">WORKSPACE</p>

      <nav className="sidebar-menu">
        {menus.map((menu) => (
          <NavLink
            key={menu.path}
            to={menu.path}
            end={menu.path === "/dashboard"}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            <span>{menu.icon}</span>
            {menu.name}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <p>JBKM TeleMail AI</p>
        <span>Smart Email Management</span>
      </div>
    </aside>
  );
}

export default Sidebar;
