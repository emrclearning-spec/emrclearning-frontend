import React, { createContext, useCallback, useContext, useState } from 'react';
import { services } from '../services';
import { User, UserRole } from '../types';

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  loginWithOtp: (email: string, otpCode: string) => Promise<User>;
  loginWithDemoRole: (role: UserRole) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    school: string;
    subject: string;
    role?: 'teacher' | 'student';
  }) => Promise<User>;
  updateProfile: (patch: Partial<User>) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => services.auth.getCurrentUser());

  const login = useCallback(async (email: string, password: string) => {
    const logged = await services.auth.login(email, password);
    setUser(logged);
    return logged;
  }, []);

  const loginWithOtp = useCallback(async (email: string, otpCode: string) => {
    const logged = await services.auth.loginWithOtp(email, otpCode);
    setUser(logged);
    return logged;
  }, []);

  const loginWithDemoRole = useCallback(async (role: UserRole) => {
    const logged = await services.auth.loginWithDemoRole(role);
    setUser(logged);
    return logged;
  }, []);

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      school: string;
      subject: string;
      role?: 'teacher' | 'student';
    }) => {
      const created = await services.auth.register({
        ...payload,
        role: payload.role === 'student' ? 'student' : 'teacher',
      });
      setUser(created);
      return created;
    },
    []
  );

  const updateProfile = useCallback(
    async (patch: Partial<User>) => {
      if (!user) throw new Error('No authenticated user');
      const updated = await services.auth.updateProfile(user.id, patch);
      setUser(updated);
      return updated;
    },
    [user]
  );

  const logout = useCallback(() => {
    services.auth.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, loginWithOtp, loginWithDemoRole, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
