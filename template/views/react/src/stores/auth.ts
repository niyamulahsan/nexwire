// ./src/stores/auth.ts

import { axios } from "@/plugins/axios";
import { create } from "zustand";

type UnknownRecord = Record<string, unknown>;

export type RoleLike = {
  id?: string | number;
  name?: string;
  title?: string;
  slug?: string;
} & UnknownRecord;

export type AuthUser = UnknownRecord & {
  id?: string | number;
  name?: string;
  role?: RoleLike | null;
  roles?: RoleLike[] | null;
};

export type LoginPayload = { email?: string; phone?: string; password: string; remember?: boolean };
export type VerifyEmailPayload = { email: string; token: string };
export type ForgotPayload = { email: string };

export type RegisterPayload = {
  name: string;
  email?: string;
  phone?: string;
  password: string;
  password_confirmation: string;
};

export type ResetPayload = {
  email: string;
  token: string;
  password: string;
  password_confirmation: string;
};

type ApiResponse<T> = { message: string; data?: T };
type AuthData = { user: AuthUser };

async function request<T>(method: "GET" | "POST", path: string, payload?: unknown): Promise<ApiResponse<T>> {
  try {
    const response = await axios.request<ApiResponse<T>>({
      method,
      url: `/api/auth${path}`,
      data: payload,
    });
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      error.message = String(error.response?.data?.message || error.message || "Request failed");
      throw error;
    }
    throw new Error("Request failed");
  }
}

const MAX_BOOTSTRAP_ATTEMPTS = 5;
const BOOTSTRAP_BACKOFF_MS = 500;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let bootstrapPromise: Promise<void> | null = null;

type AuthState = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  processing: boolean;
  initialized: boolean;
  syncUser: (value: AuthUser | null) => void;
  bootstrap: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<string>;
  register: (payload: RegisterPayload) => Promise<string>;
  verifyEmail: (payload: VerifyEmailPayload) => Promise<string>;
  forgotPassword: (payload: ForgotPayload) => Promise<string>;
  resetPassword: (payload: ResetPayload) => Promise<string>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  processing: false,
  initialized: false,

  syncUser: (value) => set({ user: value, isAuthenticated: !!value }),

  bootstrap: async () => {
    if (get().initialized) return;
    if (bootstrapPromise) return bootstrapPromise;

    bootstrapPromise = (async () => {
      for (let attempt = 1; attempt <= MAX_BOOTSTRAP_ATTEMPTS; attempt++) {
        try {
          const response = await axios.get<ApiResponse<AuthUser>>("/api/auth/me");
          get().syncUser((response.data?.data || null) as AuthUser | null);
          set({ initialized: true });
          return;
        } catch (error) {
          const backendUnreachable = axios.isAxiosError(error) && !error.response;
          if (!backendUnreachable || attempt === MAX_BOOTSTRAP_ATTEMPTS) {
            get().syncUser(null);
            set({ initialized: true });
            return;
          }
          await sleep(BOOTSTRAP_BACKOFF_MS * 2 ** (attempt - 1));
        }
      }
    })();

    try {
      await bootstrapPromise;
    } finally {
      bootstrapPromise = null;
    }
  },

  login: async (payload) => {
    set({ processing: true });
    try {
      const data = await request<AuthData>("POST", "/login", payload);
      get().syncUser((data?.data?.user || null) as AuthUser | null);
      set({ initialized: true });
      return data.message || "Login successful";
    } finally {
      set({ processing: false });
    }
  },

  register: async (payload) => {
    set({ processing: true });
    try {
      const data = await request<AuthData>("POST", "/register", payload);
      const createdUser = (data?.data?.user || null) as AuthUser | null;
      if (createdUser) {
        get().syncUser(createdUser);
        set({ initialized: true });
      } else {
        get().syncUser(null);
      }
      return data.message || "Registration successful";
    } finally {
      set({ processing: false });
    }
  },

  verifyEmail: async (payload) => {
    set({ processing: true });
    try {
      const data = await request<unknown>("POST", "/verify-email", payload);
      return data.message || "Email verified successfully";
    } finally {
      set({ processing: false });
    }
  },

  forgotPassword: async (payload) => {
    set({ processing: true });
    try {
      const data = await request<unknown>("POST", "/forgot-password", payload);
      return data.message || "If this email exists, a reset link has been sent";
    } finally {
      set({ processing: false });
    }
  },

  resetPassword: async (payload) => {
    set({ processing: true });
    try {
      const data = await request<unknown>("POST", "/reset-password", payload);
      return data.message || "Password reset successfully";
    } finally {
      set({ processing: false });
    }
  },

  logout: async () => {
    set({ processing: true });
    try {
      await request<unknown>("POST", "/logout");
    } finally {
      get().syncUser(null);
      set({ processing: false, initialized: true });
    }
  },
}));

export const useAuth = () => useAuthStore((s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }));
export const authUser = () => useAuthStore.getState().user ?? ({} as AuthUser);
export function hasRole(...wanted: string[]): boolean {
  const subject = useAuthStore.getState().user;
  if (!subject) return false;
  const current = (subject.roles ?? (subject.role ? [subject.role] : []))
    .map((item) => (item.name || item.title || item.slug || "").toLowerCase().trim())
    .filter(Boolean);
  if (!wanted.length) return current.length > 0;
  const expected = wanted.map((item) => item.toLowerCase().trim()).filter(Boolean);
  return current.some((item) => expected.includes(item));
}
