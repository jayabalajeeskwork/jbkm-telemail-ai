
import { useLocation } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";
import "./Dashboard.css";

function WorkspacePage() {
  const location = useLocation();

  const pages = {
    "/emails": {
      title: "Emails",
      description: "Manage and process your connected Gmail messages.",
      icon: "✉"
    },
    "/deadlines": {
      title: "Deadlines",
      description: "Track important tasks and upcoming deadlines.",
      icon: "◷"
    },
    "/reminders": {
      title: "Reminders",
      description: "Manage your scheduled task reminders.",
      icon: "♧"
    },
    "/telegram": {
      title: "Telegram Integration",
      description: "Connect Telegram to receive deadline notifications.",
      icon: "➤"
    },
    "/settings": {
      title: "Settings",
      description: "Manage your account and application preferences.",
      icon: "⚙"
    }
  };

  const page = pages[location.pathname];

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Header />

        <div className="dashboard-content">
          <div className="workspace-page">
            <div className="workspace-icon">
              {page?.icon}
            </div>

            <h1>{page?.title}</h1>

            <p>{page?.description}</p>

            <div className="workspace-coming-soon">
              <h3>Coming Soon</h3>
              <p>
                We are preparing this feature for JBKM TeleMail AI.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default WorkspacePage;
