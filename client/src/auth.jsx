import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api } from './api';
import { Loading } from './components/Feedback';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    api('/auth/me')
      .then((user) => {
        if (alive) setUser(user);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    const expired = () => setUser(null);
    window.addEventListener('ferrova:unauthorized', expired);
    return () => {
      alive = false;
      window.removeEventListener('ferrova:unauthorized', expired);
    };
  }, []);
  async function login(credentials) {
    const user = await api('/auth/login', { method: 'POST', body: credentials });
    setUser(user);
    return user;
  }
  async function logout() {
    await api('/auth/logout', { method: 'POST', body: {} });
    setUser(null);
  }
  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
export function Protected({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading label="Revisando tu sesión…" />;
  if (!user) return <Navigate to="/ingresar" state={{ from: location.pathname }} replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/bodega" replace />;
  return children;
}
