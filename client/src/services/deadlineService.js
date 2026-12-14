
const API_URL = import.meta.env.VITE_API_URL;

export const getDeadlines = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/deadlines`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to retrieve deadlines"
    );
  }

  return data;
};
