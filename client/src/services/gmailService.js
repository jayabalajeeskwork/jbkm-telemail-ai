
const API_URL = import.meta.env.VITE_API_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

// Connect Gmail
export const connectGmail = async () => {
  const response = await fetch(`${API_URL}/gmail/connect`, {
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to connect Gmail");
  }

  if (!data.authUrl) {
    throw new Error("Google authorization URL is missing");
  }

  window.location.href = data.authUrl;
};

// Check Gmail status
export const getGmailStatus = async () => {
  const response = await fetch(`${API_URL}/gmail/status`, {
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to check Gmail status");
  }

  return data;
};

// Get Gmail messages
export const getGmailMessages = async () => {
  const response = await fetch(`${API_URL}/gmail/messages`, {
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch Gmail messages");
  }

  return data;
};

// Disconnect Gmail
export const disconnectGmail = async () => {
  const response = await fetch(`${API_URL}/gmail/disconnect`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to disconnect Gmail");
  }

  return data;
};

// Analyze Gmail messages using Gemini
export const analyzeGmailEmails = async () => {
  const response = await fetch(`${API_URL}/emails/analyze`, {
    method: "POST",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to analyze emails");
  }

  return data;
};


export const createDeadline = async (deadlineData) => {
  const response = await fetch(`${API_URL}/deadlines`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(deadlineData)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to create deadline");
  }

  return data;
};
