import { createContext, useState, useEffect, useCallback } from "react";
import { getMe, getOwnerMe } from "../services/api";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [owner, setOwner] = useState(null);
  const [ownerToken, setOwnerToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = sessionStorage.getItem("biteup_token");
    const savedUser = sessionStorage.getItem("biteup_user");
    const savedOwnerToken = sessionStorage.getItem("biteup_owner_token");
    const savedOwner = sessionStorage.getItem("biteup_owner");
    if (savedToken && savedUser) { setToken(savedToken); setUser(JSON.parse(savedUser)); }
    if (savedOwnerToken && savedOwner) { setOwnerToken(savedOwnerToken); setOwner(JSON.parse(savedOwner)); }
    setLoading(false);
  }, []);

  const login = (newToken, newUser) => {
    sessionStorage.setItem("biteup_token", newToken);
    sessionStorage.setItem("biteup_user", JSON.stringify(newUser));
    setToken(newToken); setUser(newUser);
  };
  const logout = () => {
    sessionStorage.removeItem("biteup_token"); sessionStorage.removeItem("biteup_user");
    setToken(null); setUser(null);
  };
  const refreshUser = useCallback(async () => {
    try { const { data } = await getMe(); setUser(data); sessionStorage.setItem("biteup_user", JSON.stringify(data)); }
    catch { logout(); }
  }, []);

  const ownerLogin = (newToken, newOwner) => {
    sessionStorage.setItem("biteup_owner_token", newToken);
    sessionStorage.setItem("biteup_owner", JSON.stringify(newOwner));
    setOwnerToken(newToken); setOwner(newOwner);
  };
  const ownerLogout = () => {
    sessionStorage.removeItem("biteup_owner_token"); sessionStorage.removeItem("biteup_owner");
    setOwnerToken(null); setOwner(null);
  };
  const refreshOwner = useCallback(async () => {
    try { const { data } = await getOwnerMe(); setOwner(data); sessionStorage.setItem("biteup_owner", JSON.stringify(data)); }
    catch { ownerLogout(); }
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, refreshUser, isLoggedIn: !!token, owner, ownerToken, ownerLogin, ownerLogout, refreshOwner, isOwnerLoggedIn: !!ownerToken, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
