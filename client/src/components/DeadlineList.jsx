
import React, { useEffect, useState } from "react";
import { getDeadlines } from "../services/deadlineService";

const DeadlineList = () => {
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  if (loading) {
    return <p>Loading deadlines...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <section className="deadline-section">
      <div className="deadline-heading">
        <h2>My Deadlines</h2>

        <button onClick={loadDeadlines}>
          Refresh
        </button>
      </div>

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
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default DeadlineList;
