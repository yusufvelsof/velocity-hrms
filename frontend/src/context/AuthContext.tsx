'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  profile?: {
    role: string;
    can_view_employees?: boolean;
    can_manage_employees?: boolean;
    can_view_attendance?: boolean;
    can_manage_attendance?: boolean;
    can_view_leave?: boolean;
    can_manage_leave?: boolean;
    can_view_helpdesk?: boolean;
    can_view_expense?: boolean;
    can_view_files?: boolean;
    can_view_tasks?: boolean;
    can_view_reports?: boolean;
    can_manage_payroll?: boolean;
    can_edit_profile?: boolean;
    can_view_jobs?: boolean;
    can_manage_jobs?: boolean;
    can_view_candidates?: boolean;
    can_manage_candidates?: boolean;
    can_schedule_interviews?: boolean;
    can_view_departments?: boolean;
  };
  employee_profile?: {
    employee_id: string;
    job_title: string;
    department_name: string;
    phone_number: string;
    address: string;
    date_joined: string;
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (access: string, refresh: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchUser = async () => {
    setLoading(true);
    try {
      const response = await api.get('/users/me/');
      setUser(response.data);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (access: string, refresh: string) => {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    await fetchUser();
    router.push('/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
