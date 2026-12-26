import { createContext, useContext, useState } from "react";
import { api } from "../api.js";

const AuthContext = createContext(null);
const KEY = "gatepass_auth";

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => loadSaved().token || null);
  const [user, setUser] = useState(() => loadSaved().user || null);

  const save = (data) => {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem(KEY, JSON.stringify({ token: data.token, user: data.user }));
    return data.user;
  };

  const login = async (email, password) =>
    save(await api("/auth/login", { method: "POST", body: { email, password } }));

  const register = async (name, email, password) =>
    save(await api("/auth/register", { method: "POST", body: { name, email, password } }));

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(KEY);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
