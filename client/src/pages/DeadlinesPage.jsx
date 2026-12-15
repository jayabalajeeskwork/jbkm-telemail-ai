
import { useEffect, useState } from "react";

import {
  getDeadlines,
  createDeadline,
  editDeadline,
  updateDeadlineStatus,
  deleteDeadline
} from "../services/deadlineService";

import "./DeadlinesPage.css";

const emptyForm = {
  taskTitle: "",
  description: "",
  deadline: "",
  priority: "medium",
  category: "other"
};

function DeadlinesPage() {
  const [deadlines, setDeadlines] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // Load deadlines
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

  // Open add form
  const openAddForm = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
  };

  // Open edit form
  const openEditForm = (item) => {
    setEditId(item._id);

    setForm({
      taskTitle: item.taskTitle || "",
      description: item.description || "",
      deadline: item.deadline
        ? new Date(item.deadline).toISOString().slice(0, 10)
        : "",
      priority: item.priority || "medium",
      category: item.category || "other"
    });

    setShowForm(true);
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Close form
  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setForm(emptyForm);
  };

  // Create or edit deadline
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setActionLoading("save");

      if (editId) {
        await editDeadline(editId, form);
      } else {
        await createDeadline(form);
      }

      closeForm();
      await loadDeadlines();

    } catch (error) {
      setError(error.message);
    } finally {
      setActionLoading("");
    }
  };

  // Update status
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

  // Delete deadline
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this deadline permanently?")) {
      return;
    }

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

  // Check overdue
  const isOverdue = (item) => {
    if (item.status !== "pending" || !item.deadline) {
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(item.deadline);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate < today;
  };

  // Search and filter
  const filteredDeadlines = deadlines.filter((item) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "overdue"
        ? isOverdue(item)
        : item.status === filter);

    const searchText = search.toLowerCase();

    const matchesSearch =
      (item.taskTitle || "").toLowerCase().includes(searchText) ||
      (item.description || "").toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return <p>Loading deadlines...</p>;
  }

  return (
    <main className="deadlines-page">

      {/* Header */}
      <div className="deadlines-header">
        <div>
          <h1>My Deadlines</h1>
          <p>Manage all your tasks and important dates.</p>
        </div>

        <button onClick={loadDeadlines}>
          Refresh
        </button>
      </div>

      {error && (
        <p className="deadline-error">{error}</p>
      )}

      {/* Add / Edit Form */}
      <div className="manual-deadline-section">

        <button
          type="button"
          onClick={showForm ? closeForm : openAddForm}
        >
          {showForm ? "Close Form" : "+ Add Deadline"}
        </button>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="manual-deadline-form"
          >
            <h3>
              {editId ? "Edit Deadline" : "Add New Deadline"}
            </h3>

            <input
              type="text"
              placeholder="Task title"
              value={form.taskTitle}
              onChange={(e) =>
                setForm({
                  ...form,
                  taskTitle: e.target.value
                })
              }
              required
            />

            <textarea
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value
                })
              }
            />

            <label>Deadline</label>

            <input
              type="date"
              value={form.deadline}
              onChange={(e) =>
                setForm({
                  ...form,
                  deadline: e.target.value
                })
              }
            />

            <label>Priority</label>

            <select
              value={form.priority}
              onChange={(e) =>
                setForm({
                  ...form,
                  priority: e.target.value
                })
              }
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <label>Category</label>

            <select
              value={form.category}
              onChange={(e) =>
                setForm({
                  ...form,
                  category: e.target.value
                })
              }
            >
              <option value="payment">Payment</option>
              <option value="meeting">Meeting</option>
              <option value="assignment">Assignment</option>
              <option value="application">Application</option>
              <option value="work">Work</option>
              <option value="personal">Personal</option>
              <option value="other">Other</option>
            </select>

            <button
              type="submit"
              disabled={actionLoading === "save"}
            >
              {actionLoading === "save"
                ? "Saving..."
                : editId
                  ? "Update Deadline"
                  : "Save Deadline"}
            </button>
          </form>
        )}
      </div>

      {/* Search */}
      <input
        className="deadline-search"
        type="text"
        placeholder="Search tasks..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Filters */}
      <div className="deadline-filters">
        {[
          ["all", "All"],
          ["pending", "Pending"],
          ["completed", "Completed"],
          ["cancelled", "Cancelled"],
          ["overdue", "Overdue"]
        ].map(([value, label]) => (
          <button
            key={value}
            className={filter === value ? "active" : ""}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Deadline Cards */}
      {filteredDeadlines.length === 0 ? (
        <div className="deadlines-empty">
          <h3>No deadlines found</h3>
          <p>There are no tasks in this category.</p>
        </div>
      ) : (
        <div className="deadlines-grid">

          {filteredDeadlines.map((item) => (
            <article
              className="deadline-page-card"
              key={item._id}
            >
              <div className="deadline-card-heading">
                <h3>{item.taskTitle}</h3>

                <span className={`priority ${item.priority}`}>
                  {item.priority}
                </span>
              </div>

              <p>{item.description}</p>

              <p>
                <strong>Deadline:</strong>{" "}
                {item.deadline
                  ? new Date(item.deadline).toLocaleDateString()
                  : "No deadline"}
              </p>

              <p>
                <strong>Category:</strong> {item.category}
              </p>

              <p>
                <strong>Source:</strong> {item.source || "gmail"}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {isOverdue(item) ? "Overdue" : item.status}
              </p>

              <div className="deadline-page-actions">

                <button
                  disabled={Boolean(actionLoading)}
                  onClick={() => openEditForm(item)}
                >
                  Edit
                </button>

                {item.status === "pending" && (
                  <>
                    <button
                      disabled={Boolean(actionLoading)}
                      onClick={() =>
                        handleStatus(item._id, "completed")
                      }
                    >
                      Complete
                    </button>

                    <button
                      disabled={Boolean(actionLoading)}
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
                    disabled={Boolean(actionLoading)}
                    onClick={() =>
                      handleStatus(item._id, "pending")
                    }
                  >
                    Reopen
                  </button>
                )}

                <button
                  disabled={Boolean(actionLoading)}
                  onClick={() => handleDelete(item._id)}
                >
                  Delete
                </button>

              </div>
            </article>
          ))}

        </div>
      )}

    </main>
  );
}

export default DeadlinesPage;
