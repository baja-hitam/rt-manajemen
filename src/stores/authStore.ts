import { create } from 'zustand';
import api from '../services/api';
import storage from '../services/storage';
import { User } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    
    try {
      const data = await api.login(email, password);
      await storage.setToken(data.token);
      await storage.setUser(JSON.stringify(data.user));
      
      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
      });
      return true;
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Email atau password salah',
      });
      return false;
    }
  },

  logout: async () => {
    try {
      await api.logout();
    } catch {}
    
    await storage.clear();
    set({
      user: null,
      isAuthenticated: false,
    });
  },

  checkAuth: async () => {
    set({ isLoading: true });
    
    try {
      const token = await storage.getToken();
      if (!token) {
        set({ isAuthenticated: false, isLoading: false });
        return;
      }

      const userData = await storage.getUser();
      if (userData) {
        set({
          user: JSON.parse(userData),
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({ isAuthenticated: false, isLoading: false });
      }
    } catch {
      set({ isAuthenticated: false, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
