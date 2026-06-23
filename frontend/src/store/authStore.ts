import { create } from 'zustand';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isEmailVerified: boolean;
}

interface AuthState {
  user: UserProfile | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: UserProfile, accessToken: string, refreshToken: string) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('twinme_user') || 'null'),
  accessToken: localStorage.getItem('twinme_access_token'),
  refreshToken: localStorage.getItem('twinme_refresh_token'),
  isAuthenticated: !!localStorage.getItem('twinme_access_token'),
  isLoading: false,

  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem('twinme_user', JSON.stringify(user));
    localStorage.setItem('twinme_access_token', accessToken);
    localStorage.setItem('twinme_refresh_token', refreshToken);
    set({
      user,
      accessToken,
      refreshToken,
      isAuthenticated: true,
    });
  },

  clearAuth: () => {
    localStorage.removeItem('twinme_user');
    localStorage.removeItem('twinme_access_token');
    localStorage.removeItem('twinme_refresh_token');
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
    });
  },

  setLoading: (loading) => set({ isLoading: loading }),
}));
