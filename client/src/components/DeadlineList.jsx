
import React, { useEffect, useState } from "react";

import {
  getDeadlines,
  updateDeadlineStatus,
  deleteDeadline
} from "../services/deadlineService";

import "./DeadlineList.css";

const DeadlineList = () => {
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const loadDeadlines = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDeadlines();
      setDeadlines(data.deadlines || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeadlines();
  }, []);

  const handleStatus = async (id, status) => {
    try {
      setActionLoading(id);
      setError("");

      await updateDeadlineStatus(id, status);
      await loadDeadlines();

    } catch (error) {
      setError(error.message);
    } finally {
      setActionLoading("");
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this deadline?"
    );

    if (!confirmDelete) return;

    try {
      setActionLoading(id);
      setError("");

      await deleteDeadline(id);
      await loadDeadlines();

    } catch (error) {
      setError(error.message);
    } finally {
      setActionLoading("");
    }
  };

  if (loading) {
    return <p>Loading deadlines...</p>;
  }

  return (
    <section className="deadline-section">
      <div className="deadline-heading">
        <h2>My Deadlines</h2>

        <button onClick={loadDeadlines}>
          Refresh
        </button>
      </div>

      {error && <p className="deadline-error">{error}</p>}

      {deadlines.length === 0 ? (
        <p>No deadlines found.</p>
      ) : (
        <div className="deadline-list">
          {deadlines.map((item) => (
            <div className="deadline-card" key={item._id}>
              <h3>{item.taskTitle}</h3>

              <p>{item.description}</p>

              <p>
                <strong>Deadline:</strong>{" "}
                {item.deadline
                  ? new Date(item.deadline).toLocaleDateString()
                  : "No deadline"}
              </p>

              <p>
                <strong>Priority:</strong> {item.priority}
              </p>

              <p>
                <strong>Category:</strong> {item.category}
              </p>

              <p>
                <strong>Status:</strong> {item.status}
              </p>

              <div className="deadline-actions">
                {item.status === "pending" && (
                  <>
                    <button
                      disabled={actionLoading === item._id}
                      onClick={() =>
                        handleStatus(item._id, "completed")
                      }
                    >
                      Complete
                    </button>

                    <button
                      disabled={actionLoading === item._id}
                      onClick={() =>
                        handleStatus(item._id, "cancelled")
                      }
                    >
                      Cancel
                    </button>
                  </>
                )}

                {item.status === "completed" && (
                  <button
                    disabled={actionLoading === item._id}
                    onClick={() =>
                      handleStatus(item._id, "pending")
                    }
                  >
                    Reopen
                  </button>
                )}

                <button
                  disabled={actionLoading === item._id}
                  onClick={() => handleDelete(item._id)}
                >
                  Delete
                </button>
              </div>

              {actionLoading === item._id && (
                <p>Updating...</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default DeadlineList;
