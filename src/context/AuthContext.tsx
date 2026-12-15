import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import apiClient, {
  clearStoredToken,
  extractApiError,
  getStoredToken,
  setStoredToken,
} from '../services/api/client';
import type { User } from '../types';

interface LoginResult {
  ok: boolean;
  user?: User;
  error?: string;
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  login: (identifier: string, password: string, rememberMe?: boolean) => Promise<LoginResult>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(Boolean(getStoredToken()));

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return;
    }
    try {
      const { data } = await apiClient.get<{ user: User }>('/api/auth/me');
      setUser(data.user);
    } catch {
      clearStoredToken();
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (identifier: string, password: string, rememberMe = true): Promise<LoginResult> => {
    if (!identifier.trim() || !password) {
      return { ok: false, error: 'Please enter your credentials.' };
    }
    try {
      const { data } = await apiClient.post<{ access_token: string; user: User }>('/api/auth/login', {
        identifier: identifier.trim(),
        password,
      });
      setStoredToken(data.access_token, rememberMe);
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch (error) {
      return {
        ok: false,
        error: extractApiError(error, 'Those sign-in details weren’t recognized. Check them and try again.'),
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await apiClient.post('/api/auth/logout');
      }
    } catch {
      // Ignore network errors during logout cleanup
    } finally {
      clearStoredToken();
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      authLoading,
      login,
      logout,
      refreshUser,
    }),
    [user, authLoading, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
