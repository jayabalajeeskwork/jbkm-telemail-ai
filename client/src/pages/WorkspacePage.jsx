
import { useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

import {
  connectGmail,
  getGmailStatus,
  getGmailMessages,
  disconnectGmail,
  analyzeGmailEmails
} from "../services/gmailService";

import "./Dashboard.css";

function WorkspacePage() {
  const location = useLocation();

  const [gmailConnected, setGmailConnected] = useState(false);
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  const [analysisResults, setAnalysisResults] = useState([]);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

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
  const isEmailsPage = location.pathname === "/emails";

  // Fetch Gmail messages
  const fetchEmails = async (active = true) => {
    try {
      setLoading(true);

      const result = await getGmailMessages();

      if (active) {
        setEmails(result.emails || []);
      }
    } catch (err) {
      if (active) {
        setError(err.message);
      }
    } finally {
      if (active) {
        setLoading(false);
      }
    }
  };

  // Check Gmail connection when Emails page opens
  useEffect(() => {
    if (!isEmailsPage) return;

    let active = true;

    const checkConnection = async () => {
      setChecking(true);
      setError("");

      const params = new URLSearchParams(location.search);
      const gmailResult = params.get("gmail");

      if (gmailResult === "connected") {
        setMessage("Gmail connected successfully!");
      } else if (gmailResult === "error") {
        setError("Gmail connection failed. Please try again.");
      } else {
        setMessage("");
      }

      try {
        const result = await getGmailStatus();

        if (!active) return;

        setGmailConnected(result.connected);

        if (result.connected) {
          await fetchEmails(active);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    };

    checkConnection();

    return () => {
      active = false;
    };
  }, [location.pathname, location.search]);

  // Connect Gmail
  const handleConnectGmail = async () => {
    try {
      setError("");
      setMessage("");
      setLoading(true);

      await connectGmail();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  // Disconnect Gmail
  const handleDisconnectGmail = async () => {
    try {
      setError("");
      setMessage("");

      await disconnectGmail();

      setGmailConnected(false);
      setEmails([]);
      setAnalysisResults([]);

      setMessage("Gmail disconnected successfully.");
    } catch (err) {
      setError(err.message);
    }
  };

  // Analyze emails using Gemini AI
  const handleAnalyzeEmails = async () => {
    try {
      setError("");
      setMessage("");
      setAnalysisResults([]);
      setAnalyzing(true);

      const result = await analyzeGmailEmails();

      setAnalysisResults(result.results || []);

      setMessage(
        `Gemini analysis completed: ${result.analyzed} of ${result.total} emails analyzed.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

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

            {isEmailsPage ? (
              <div className="emails-section">

                {checking ? (
                  <p>Checking Gmail connection...</p>
                ) : (
                  <>
                    {message && (
                      <p className="gmail-success">
                        {message}
                      </p>
                    )}

                    {error && (
                      <p className="gmail-error">
                        {error}
                      </p>
                    )}

                    {!gmailConnected ? (
                      <div className="gmail-connect-card">
                        <h3>Connect your Gmail account</h3>

                        <p>
                          Allow JBKM TeleMail AI to read your emails
                          and identify important deadlines.
                        </p>

                        <button
                          onClick={handleConnectGmail}
                          disabled={loading}
                        >
                          {loading ? "Connecting..." : "Connect Gmail"}
                        </button>
                      </div>
                    ) : (
                      <div className="gmail-connected-section">

                        <div className="gmail-connected-header">
                          <h3>Gmail Connected</h3>

                          <button
                            onClick={handleDisconnectGmail}
                          >
                            Disconnect
                          </button>
                        </div>

                        <h3>Your Recent Emails</h3>

                        {loading ? (
                          <p>Loading emails...</p>
                        ) : emails.length === 0 ? (
                          <p>No recent emails found.</p>
                        ) : (
                          <div className="gmail-email-list">
                            {emails.map((email) => (
                              <div
                                className="gmail-email-card"
                                key={email.id}
                              >
                                <h4>
                                  {email.subject || "(No Subject)"}
                                </h4>

                                <p>
                                  <strong>From:</strong> {email.from}
                                </p>

                                <p>
                                  <strong>Date:</strong> {email.date}
                                </p>

                                <p>{email.snippet}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="gmail-actions">
                          <button
                            onClick={() => fetchEmails()}
                            disabled={loading || analyzing}
                          >
                            {loading ? "Refreshing..." : "Refresh Emails"}
                          </button>

                          <button
                            onClick={handleAnalyzeEmails}
                            disabled={loading || analyzing || emails.length === 0}
                          >
                            {analyzing ? "Analyzing Emails..." : "Analyze Emails"}
                          </button>
                        </div>

                        {analyzing && (
                          <p>
                            Gemini AI is checking your emails for
                            important tasks and deadlines. Please wait...
                          </p>
                        )}

                        {analysisResults.length > 0 && (
                          <div className="gmail-analysis-section">
                            <h3>Gemini AI Analysis Results</h3>

                            {analysisResults.map((item) => (
                              <div
                                className="gmail-analysis-card"
                                key={item.emailId}
                              >
                                <h4>
                                  {item.subject || "(No Subject)"}
                                </h4>

                                {item.analysis ? (
                                  <>
                                    <p>
                                      <strong>Important:</strong>{" "}
                                      {item.analysis.isImportant ? "Yes" : "No"}
                                    </p>

                                    <p>
                                      <strong>Task:</strong>{" "}
                                      {item.analysis.taskTitle || "No task detected"}
                                    </p>

                                    <p>
                                      <strong>Description:</strong>{" "}
                                      {item.analysis.description || "No description"}
                                    </p>

                                    <p>
                                      <strong>Has Deadline:</strong>{" "}
                                      {item.analysis.hasDeadline ? "Yes" : "No"}
                                    </p>

                                    <p>
                                      <strong>Deadline:</strong>{" "}
                                      {item.analysis.deadline
                                        ? new Date(item.analysis.deadline).toLocaleString()
                                        : "No deadline found"}
                                    </p>

                                    <p>
                                      <strong>Priority:</strong>{" "}
                                      {item.analysis.priority}
                                    </p>

                                    <p>
                                      <strong>Category:</strong>{" "}
                                      {item.analysis.category}
                                    </p>
                                  </>
                                ) : (
                                  <p className="gmail-error">
                                    This email could not be analyzed.
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="workspace-coming-soon">
                <h3>Coming Soon</h3>

                <p>
                  We are preparing this feature for JBKM TeleMail AI.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default WorkspacePage;
