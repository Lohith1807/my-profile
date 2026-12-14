import React, { createContext, useState, useEffect, useCallback } from 'react';
import { setApiAuthToken } from '../services/apiClient.js';
import { authService } from '../services/authService.js';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // In-memory session token so closing/refreshing the website ends the session
  const [token, setToken] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    try {
      localStorage.removeItem('loki_admin_token');
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setApiAuthToken(token);
    if (!token) {
      setIsLoggedIn(false);
      return;
    }

    authService
      .verifySession()
      .then(() => setIsLoggedIn(true))
      .catch(() => {
        setToken('');
        setApiAuthToken('');
        setIsLoggedIn(false);
      });
  }, [token]);

  const loginWithToken = useCallback((newToken) => {
    setApiAuthToken(newToken);
    setToken(newToken);
    setIsLoggedIn(true);
  }, []);

  const logout = useCallback(() => {
    setToken('');
    setApiAuthToken('');
    setIsLoggedIn(false);
  }, []);

  return (
    <AuthContext.Provider value={{ token, isLoggedIn, loginWithToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
