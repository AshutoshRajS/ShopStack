import React from "react";
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api, { setAccessToken } from '../api/client.js';


const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.post('/auth/refresh').then((res) => {
      if (!active) return;
      setAccessToken(res.data.accessToken);
      setUser(res.data.user);
    }).catch(() => {
      setAccessToken(null);
      if (active) setUser(null);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  };

  const register = async (details) => api.post('/auth/register', details);

  const logout = async () => {
    try { await api.post('/auth/logout'); }
    finally { setAccessToken(null); setUser(null); }
  };

  const value = useMemo(() => ({ user, loading, login, register, logout, setUser }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
