import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../lib/api';
import { useResumeStore } from './useResumeStore';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:      null,
      token:     null,
      isLoading: false,
      error:     null,

      // Register new user
      register: async (name, email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await api.post('/auth/register', { name, email, password });
          set({ user: data.user, token: data.token, isLoading: false });
          // Fetch cloud resumes
          await useResumeStore.getState().fetchFromCloud();
          return { success: true };
        } catch (err) {
          const msg = err.response?.data?.message || 'Registration failed.';
          set({ error: msg, isLoading: false });
          return { success: false, message: msg };
        }
      },

      // Login existing user
      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await api.post('/auth/login', { email, password });
          set({ user: data.user, token: data.token, isLoading: false });
          // Fetch cloud resumes
          await useResumeStore.getState().fetchFromCloud();
          return { success: true };
        } catch (err) {
          const msg = err.response?.data?.message || 'Login failed.';
          set({ error: msg, isLoading: false });
          return { success: false, message: msg };
        }
      },

      // Validate stored token on app load
      checkAuth: async () => {
        const token = get().token;
        if (!token) return;
        try {
          const { data } = await api.get('/auth/me');
          set({ user: data.user });
          // Hydrate cloud resumes on app load/token check
          await useResumeStore.getState().fetchFromCloud();
        } catch {
          // Token is expired or invalid — clear state
          set({ user: null, token: null });
          useResumeStore.setState({ resumes: [], activeResumeId: null });
        }
      },

      // Logout
      logout: () => {
        set({ user: null, token: null, error: null });
        // Clear resumes from memory and local storage
        useResumeStore.setState({ resumes: [], activeResumeId: null });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'rf-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
);
