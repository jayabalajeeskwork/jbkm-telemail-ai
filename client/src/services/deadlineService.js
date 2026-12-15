
const API_URL = import.meta.env.VITE_API_URL;

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
  "Content-Type": "application/json",
});

// Get all deadlines
export const getDeadlines = async () => {
  const response = await fetch(`${API_URL}/deadlines`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to retrieve deadlines");
  }

  return data;
};

// Create manual deadline
export const createDeadline = async (deadlineData) => {
  const response = await fetch(`${API_URL}/deadlines`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(deadlineData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to create deadline");
  }

  return data;
};

// Update deadline status
export const updateDeadlineStatus = async (id, status) => {
  const response = await fetch(`${API_URL}/deadlines/${id}/status`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ status }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to update deadline");
  }

  return data;
};

// Delete deadline
export const deleteDeadline = async (id) => {
  const response = await fetch(`${API_URL}/deadlines/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to delete deadline");
  }

  return data;
};



export const editDeadline = async (id, deadlineData) => {
  const response = await fetch(`${API_URL}/deadlines/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(deadlineData)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to update deadline");
  }

  return data;
};
