
import { useEffect, useState } from "react";

import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";
import DeadlineList from "../components/DeadlineList";

import { getDeadlines } from "../services/deadlineService";

import "./Dashboard.css";

function Dashboard() {
  const [deadlines, setDeadlines] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await getDeadlines();
        setDeadlines(data.deadlines || []);
      } catch (error) {
        console.error("Dashboard loading error:", error.message);
      }
    };

    loadDashboard();
  }, []);

  const today = new Date();
  const nextWeek = new Date();
  nextWeek.setDate(today.getDate() + 7);

  const activeDeadlines = deadlines.filter(
    (item) =>
      item.hasDeadline &&
      item.status === "pending" &&
      item.deadline &&
      new Date(item.deadline) >= today
  ).length;

  const upcomingTasks = deadlines.filter(
    (item) =>
      item.status === "pending" &&
      item.deadline &&
      new Date(item.deadline) >= today &&
      new Date(item.deadline) <= nextWeek
  ).length;

  const stats = [
    {
      title: "Detected Tasks",
      value: deadlines.length,
      description: "Tasks identified by Gemini",
      icon: "✉",
    },
    {
      title: "Active Deadlines",
      value: activeDeadlines,
      description: "Pending future deadlines",
      icon: "◷",
    },
    {
      title: "Upcoming Tasks",
      value: upcomingTasks,
      description: "Due within 7 days",
      icon: "✓",
    },
    {
      title: "Active Reminders",
      value: "0",
      description: "Telegram integration pending",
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

            <button className="connect-email-button">
              Connect Gmail
            </button>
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

          <DeadlineList />

          <section className="dashboard-lower">
            <div className="dashboard-panel">
              <div className="panel-heading">
                <h3>Recent Activity</h3>
              </div>

              <div className="empty-state">
                <div className="empty-icon">✉</div>
                <h4>No recent activity</h4>
                <p>
                  Your email processing activity will appear here.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
