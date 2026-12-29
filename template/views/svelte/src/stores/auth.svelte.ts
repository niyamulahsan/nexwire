import { axios } from "@/plugins/axios";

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
export type RegisterPayload = { name: string; email?: string; phone?: string; password: string; password_confirmation: string };
export type ResetPayload = { email: string; token: string; password: string; password_confirmation: string };

type ApiResponse<T> = { message: string; data?: T };
type AuthData = { user: AuthUser };

async function request<T>(method: "GET" | "POST", path: string, payload?: unknown): Promise<ApiResponse<T>> {
  try {
    const response = await axios.request<ApiResponse<T>>({ method, url: `/api/auth${path}`, data: payload });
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

let _user = $state<AuthUser | null>(null);
let _processing = $state(false);
let _initialized = $state(false);

export function authUser() {
  return _user ?? ({} as AuthUser);
}
export function authUserOrNull() {
  return _user;
}
export function isAuthenticated() {
  return !!_user;
}
export function authProcessing() {
  return _processing;
}
export function authInitialized() {
  return _initialized;
}

export function syncUser(value: AuthUser | null) {
  _user = value;
}

export async function bootstrapAuth(): Promise<void> {
  if (_initialized) return;
  if (bootstrapPromise) return bootstrapPromise;

  bootstrapPromise = (async () => {
    for (let attempt = 1; attempt <= MAX_BOOTSTRAP_ATTEMPTS; attempt++) {
      try {
        const response = await axios.get<ApiResponse<AuthUser>>("/api/auth/me");
        syncUser((response.data?.data || null) as AuthUser | null);
        _initialized = true;
        return;
      } catch (error) {
        const backendUnreachable = axios.isAxiosError(error) && !error.response;
        if (!backendUnreachable || attempt === MAX_BOOTSTRAP_ATTEMPTS) {
          syncUser(null);
          _initialized = true;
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
}

export async function login(payload: LoginPayload): Promise<string> {
  _processing = true;
  try {
    const data = await request<AuthData>("POST", "/login", payload);
    syncUser((data?.data?.user || null) as AuthUser | null);
    _initialized = true;
    return data.message || "Login successful";
  } finally {
    _processing = false;
  }
}

export async function register(payload: RegisterPayload): Promise<string> {
  _processing = true;
  try {
    const data = await request<AuthData>("POST", "/register", payload);
    const createdUser = (data?.data?.user || null) as AuthUser | null;
    if (createdUser) {
      syncUser(createdUser);
      _initialized = true;
    } else {
      syncUser(null);
    }
    return data.message || "Registration successful";
  } finally {
    _processing = false;
  }
}

export async function verifyEmail(payload: VerifyEmailPayload): Promise<string> {
  _processing = true;
  try {
    const data = await request<unknown>("POST", "/verify-email", payload);
    return data.message || "Email verified successfully";
  } finally {
    _processing = false;
  }
}

export async function forgotPassword(payload: ForgotPayload): Promise<string> {
  _processing = true;
  try {
    const data = await request<unknown>("POST", "/forgot-password", payload);
    return data.message || "If this email exists, a reset link has been sent";
  } finally {
    _processing = false;
  }
}

export async function resetPassword(payload: ResetPayload): Promise<string> {
  _processing = true;
  try {
    const data = await request<unknown>("POST", "/reset-password", payload);
    return data.message || "Password reset successfully";
  } finally {
    _processing = false;
  }
}

export async function logout(): Promise<void> {
  _processing = true;
  try {
    await request<unknown>("POST", "/logout");
  } finally {
    syncUser(null);
    _processing = false;
    _initialized = true;
  }
}

export function hasRole(...wanted: string[]): boolean {
  const subject = _user;
  if (!subject) return false;
  const current = (subject.roles ?? (subject.role ? [subject.role] : []))
    .map((item) => (item.name || item.title || item.slug || "").toLowerCase().trim())
    .filter(Boolean);
  if (!wanted.length) return current.length > 0;
  const expected = wanted.map((item) => item.toLowerCase().trim()).filter(Boolean);
  return current.some((item) => expected.includes(item));
}

export const authStore = {
  get user() {
    return _user;
  },
  get isAuthenticated() {
    return isAuthenticated();
  },
  get processing() {
    return _processing;
  },
  get initialized() {
    return _initialized;
  },
  syncUser,
  bootstrap: bootstrapAuth,
  login,
  register,
  verifyEmail,
  forgotPassword,
  resetPassword,
  logout
};
