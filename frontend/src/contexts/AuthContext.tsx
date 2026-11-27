import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, JwtResponse } from '@/types';
import { authApi } from '@/services/api';
import { clearStoredAuth, getStoredAuthToken, saveStoredAuthToken } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAdmin: boolean;
  login: (tokenData: JwtResponse) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => getStoredAuthToken());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = getStoredAuthToken();
    if (storedToken) {
      authApi.getMe()
        .then(setUser)
        .catch(() => {
          clearStoredAuth();
          setToken(null);
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = (tokenData: JwtResponse) => {
    saveStoredAuthToken(tokenData.token);
    setToken(tokenData.token);
    setUser({
      id: tokenData.id,
      name: tokenData.name,
      email: tokenData.email,
      role: tokenData.role as User['role'],
      isActive: true,
      createdAt: new Date().toISOString(),
    });
    authApi.getMe().then(setUser).catch(() => {
      console.error('Failed to refresh the authenticated user profile.');
    });
  };

  const logout = () => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    const u = await authApi.getMe();
    setUser(u);
  };

  const isAdmin = user?.role === 'ROLE_ADMIN';

  return (
    <AuthContext.Provider value={{ user, token, isLoading, isAdmin, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
