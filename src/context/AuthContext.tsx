import { createContext, useContext, useMemo, useState } from 'react';
import type { User, UserRole } from '../types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<boolean>;
  signup: (fullName: string, email: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const demoUser: User = {
  id: 'U101',
  fullName: 'Aisha Nair',
  email: 'analyst@finguard.ai',
  role: 'Fraud Analyst',
  isActive: true,
  lastLogin: new Date().toISOString(),
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('finguard-user');
    return storedUser ? JSON.parse(storedUser) : demoUser;
  });

  const login = async (email: string, password: string, rememberMe = true) => {
    if (!email || !password) return false;

    const nextUser = { ...demoUser, email };
    setUser(nextUser);
    if (rememberMe) {
      localStorage.setItem('finguard-user', JSON.stringify(nextUser));
    }
    return true;
  };

  const signup = async (fullName: string, email: string, password: string, role: UserRole) => {
    if (!fullName || !email || !password) return false;
    const nextUser = { ...demoUser, fullName, email, role };
    setUser(nextUser);
    localStorage.setItem('finguard-user', JSON.stringify(nextUser));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('finguard-user');
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      signup,
      logout,
    }),
    [user],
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
