import { createContext, useContext, useState } from "react";

import {
  loginUser,
  registerUser,
  googleLoginUser,
  linkGoogleAccount,
} from "../services/authService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("token") || null,
  );

  const saveAuthentication = (response) => {
    localStorage.setItem("token", response.token);
    localStorage.setItem("user", JSON.stringify(response.user));

    setToken(response.token);
    setUser(response.user);
  };

  const register = async (userData) => {
    const response = await registerUser(userData);
    saveAuthentication(response);
    return response;
  };

  const login = async (userData) => {
    const response = await loginUser(userData);
    saveAuthentication(response);
    return response;
  };

  const googleLogin = async (credential) => {
    const response = await googleLoginUser(credential);
    saveAuthentication(response);
    return response;
  };

  const linkGoogle = async (credential) => {
    const response = await linkGoogleAccount(credential, token);

    const updatedUser = {
      ...user,
      authProvider: "both",
    };

    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);

    return response;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        register,
        login,
        googleLogin,
        linkGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
