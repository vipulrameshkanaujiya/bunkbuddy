

import { createStore } from 'zustand/vanilla';
import { UserRole } from '../../lib/auth/guards';

export interface StudentProfile {
  id: string;
  name: string;
  rollNumber: string;
  email: string;
  cohort: string;
  cohortLabel: string;
  practicalGroup: 'Group A' | 'Group B' | 'Unit 1' | 'Unit 2';
  role: UserRole;
  isOnboarded: boolean;
  avatarUrl?: string;
  birthYear: number;
}

interface AuthState {
  user: StudentProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  theme: 'system' | 'light' | 'dark';
  timeFormat: '12h' | '24h';
  birthdayBroadcastOptIn: boolean;

  setUser: (user: StudentProfile | null) => void;
  setTheme: (theme: 'system' | 'light' | 'dark') => void;
  setTimeFormat: (format: '12h' | '24h') => void;
  setBirthdayOptIn: (optIn: boolean) => void;
  logout: () => void;
}

export const DEFAULT_STUDENT_VIPUL: StudentProfile = {
  id: 'usr_vipul_24052',
  name: 'Vipul',
  rollNumber: '24052',
  email: 'vipul.mbbs24@gmail.com',
  cohort: '2026',
  cohortLabel: '1st Proff MBBS (2026)',
  practicalGroup: 'Group B',
  role: 'STUDENT',
  isOnboarded: true,
  birthYear: 2005,
};

export const authStore = createStore<AuthState>((set) => ({
  user: DEFAULT_STUDENT_VIPUL,
  isAuthenticated: true,
  isLoading: false,
  theme: 'light',
  timeFormat: '12h',
  birthdayBroadcastOptIn: true,

  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setTheme: (theme) => set({ theme }),
  setTimeFormat: (timeFormat) => set({ timeFormat }),
  setBirthdayOptIn: (birthdayBroadcastOptIn) => set({ birthdayBroadcastOptIn }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));

export const useAuthStore = authStore;
