/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { api } from '../services/api';
import type { ApiUser, AuthTokens } from '../types/api';

export type Role = 'admin' | 'cashier' ;

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

interface AuthContextType {
  user: AuthUser | null;
  tokens: AuthTokens | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "dreamsCafe.session";

const loadSession = () => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as { user: AuthUser; tokens: AuthTokens };
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const session = useMemo(() => loadSession(), []);
  const [user, setUser] = useState<AuthUser | null>(session?.user ?? null);
  const [tokens, setTokens] = useState<AuthTokens | null>(session?.tokens ?? null);

  const mapRole = (role: ApiUser["role"]): Role => {
    if (role === "ADMIN") return "admin";
    if (role === "CASHIER") return "cashier";
    return "cashier";
  };

  const login = async (email: string, password: string) => {
    const response = await api.auth.login(email, password);
    const nextUser: AuthUser = {
      id: response.user.id,
      name: response.user.name,
      email: response.user.email,
      role: mapRole(response.user.role),
    };
    setUser(nextUser);
    setTokens(response.tokens);
    if (typeof window !== "undefined") {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user: nextUser, tokens: response.tokens })
      );
    }
  };

  const logout = () => {
    setUser(null);
    setTokens(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  return (
    <AuthContext.Provider value={{ user, tokens, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
