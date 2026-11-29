import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('cartverse_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('cartverse_token'));
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get('/users/profile')
      .then((res) => {
        setUser(res.data.data);
        localStorage.setItem('cartverse_user', JSON.stringify(res.data.data));
      })
      .catch(() => {
        localStorage.removeItem('cartverse_token');
        localStorage.removeItem('cartverse_user');
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const persistSession = (newToken, newUser) => {
    localStorage.setItem('cartverse_token', newToken);
    localStorage.setItem('cartverse_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const login = async (credentials) => {
    const res = await api.post('/users/login', credentials);
    const { token: jwtToken, user: userData } = res.data.data;
    persistSession(jwtToken, userData);
    return userData;
  };

  const register = async (payload) => {
    const res = await api.post('/users/register', payload);
    const { token: jwtToken, user: userData } = res.data.data;
    persistSession(jwtToken, userData);
    return userData;
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('cartverse_user', JSON.stringify(updatedUser));
  };

  const logout = () => {
    localStorage.removeItem('cartverse_token');
    localStorage.removeItem('cartverse_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
