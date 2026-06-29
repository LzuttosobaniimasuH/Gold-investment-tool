import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: async (username: string, password: string) => {
        if (username && password.length >= 6) {
          set({
            user: {
              id: 'user_' + Date.now(),
              username,
              email: username + '@example.com',
              phone: '',
              avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
              createdAt: new Date().toISOString(),
            },
            isAuthenticated: true,
          });
          return true;
        }
        return false;
      },

      register: async (username: string, email: string, password: string) => {
        if (username && email && password.length >= 6) {
          set({
            user: {
              id: 'user_' + Date.now(),
              username,
              email,
              phone: '',
              avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
              createdAt: new Date().toISOString(),
            },
            isAuthenticated: true,
          });
          return true;
        }
        return false;
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },

      updateProfile: (data: Partial<User>) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...data } : null,
        }));
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
