
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL
});

export const registerUser = async (userData) => {
  const response = await API.post("/auth/register", userData);
  return response.data;
};

export const loginUser = async (userData) => {
  const response = await API.post("/auth/login", userData);
  return response.data;
};

export const googleLoginUser = async (credential) => {
  const response = await API.post("/auth/google", {
    credential
  });
  return response.data;
};

export const getUserProfile = async (token) => {
  const response = await API.get("/users/profile", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return response.data;
};


export const linkGoogleAccount = async (credential, token) => {
  const response = await API.post(
    "/auth/link-google",
    { credential },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data;
};
