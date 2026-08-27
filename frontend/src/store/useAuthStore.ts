import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserDetails {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'citizen' | 'officer' | 'superadmin';
  isPhoneVerified: boolean;
  photoUrl?: string;
  signatureUrl?: string;
  aadhaarMock?: string;
  dob?: string;
  address?: {
    permanent: { street: string; city: string; state: string; zip: string };
    current: { street: string; city: string; state: string; zip: string };
  };
}

interface AuthState {
  user: UserDetails | null;
  accessToken: string | null;
  refreshToken: string | null;
  theme: 'light' | 'dark';
  highContrast: boolean;
  fontSize: number; // 100 for default, 110 for medium, 120 for large
  setUser: (user: UserDetails | null) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
  toggleTheme: () => void;
  toggleHighContrast: () => void;
  setFontSize: (size: number) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      theme: 'light',
      highContrast: false,
      fontSize: 100,
      setUser: (user) => set({ user }),
      setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),
      logout: () => set({ user: null, accessToken: null, refreshToken: null }),
      toggleTheme: () =>
        set((state) => {
          const nextTheme = state.theme === 'light' ? 'dark' : 'light';
          const root = window.document.documentElement;
          root.classList.remove('light', 'dark');
          root.classList.add(nextTheme);
          return { theme: nextTheme };
        }),
      toggleHighContrast: () =>
        set((state) => {
          const nextHC = !state.highContrast;
          if (nextHC) {
            document.body.classList.add('high-contrast');
          } else {
            document.body.classList.remove('high-contrast');
          }
          return { highContrast: nextHC };
        }),
      setFontSize: (fontSize) =>
        set(() => {
          document.documentElement.style.fontSize = `${(fontSize / 100) * 16}px`;
          return { fontSize };
        }),
    }),
    {
      name: 'eseva-auth-store',
    }
  )
);
