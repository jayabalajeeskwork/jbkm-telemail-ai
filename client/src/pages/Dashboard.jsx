import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";
import "./Dashboard.css";

function Dashboard() {
  const stats = [
    {
      title: "Total Emails",
      value: "0",
      description: "Emails processed",
      icon: "✉",
    },
    {
      title: "Active Deadlines",
      value: "0",
      description: "Tasks to complete",
      icon: "◷",
    },
    {
      title: "Upcoming Tasks",
      value: "0",
      description: "Tasks approaching",
      icon: "✓",
    },
    {
      title: "Active Reminders",
      value: "0",
      description: "Reminders scheduled",
      icon: "♧",
    },
  ];

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Header />

        <div className="dashboard-content">
          <section className="welcome-section">
            <div>
              <h1>Welcome to JBKM TeleMail AI</h1>
              <p>
                Manage your emails, track important deadlines and never miss a
                task.
              </p>
            </div>

            <button className="connect-email-button">Connect Gmail</button>
          </section>

          <section className="dashboard-stats">
            {stats.map((stat) => (
              <div className="stat-card" key={stat.title}>
                <div className="stat-card-top">
                  <span>{stat.title}</span>
                  <div className="stat-icon">{stat.icon}</div>
                </div>

                <h2>{stat.value}</h2>

                <p>{stat.description}</p>
              </div>
            ))}
          </section>

          <section className="dashboard-lower">
            <div className="dashboard-panel">
              <div className="panel-heading">
                <h3>Upcoming Deadlines</h3>
                <span>View all</span>
              </div>

              <div className="empty-state">
                <div className="empty-icon">◷</div>
                <h4>No deadlines yet</h4>
                <p>
                  Connect your Gmail account to discover important deadlines
                  from your emails.
                </p>
              </div>
            </div>

            <div className="dashboard-panel">
              <div className="panel-heading">
                <h3>Recent Activity</h3>
              </div>

              <div className="empty-state">
                <div className="empty-icon">✉</div>
                <h4>No recent activity</h4>
                <p>Your email processing activity will appear here.</p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
