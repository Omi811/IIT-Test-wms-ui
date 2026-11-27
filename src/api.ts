import type {
  AuditorDashboardResponse,
  ShuttleStatus,
  User,
  UserRole,
  WarehouseMapResponse,
} from "./types";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const TOKEN_KEY = "wms_access_token";
const USER_KEY = "wms_user";

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function saveAuthSession(token: string, user: User): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail =
      typeof data.detail === "string"
        ? data.detail
        : Object.values(data).flat().join(" ") || `Request failed (${res.status})`;
    throw new Error(detail);
  }
  return data as T;
}

export const api = {
  login(username: string, password: string) {
    return request<{ access: string; refresh: string; user: User }>(
      "/api/auth/login/",
      {
        method: "POST",
        body: JSON.stringify({ username, password }),
      }
    );
  },

  me() {
    return request<User>("/api/auth/me/");
  },

  getWarehouseMap() {
    return request<WarehouseMapResponse>("/api/warehouse/map/");
  },

  loadPallet(payload: {
    pallet_number: string;
    barcode: string;
    item_name: string;
    quantity: number;
    destination: string;
  }) {
    return request<{ message: string }>("/api/warehouse/load/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  unloadPallet(location: string) {
    return request<{ message: string }>("/api/warehouse/unload/", {
      method: "POST",
      body: JSON.stringify({ location }),
    });
  },

  getShuttleStatus() {
    return request<ShuttleStatus>("/api/shuttle/");
  },

  getAuditorDashboard() {
    return request<AuditorDashboardResponse>("/api/auditor/dashboard/");
  },

  listUsers() {
    return request<User[]>("/api/users/");
  },

  createUser(payload: { username: string; password: string; role: UserRole }) {
    return request<User>("/api/users/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateUser(id: number, payload: Partial<Pick<User, "role" | "is_active">>) {
    return request<User>(`/api/users/${id}/`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  deleteUser(id: number) {
    return request<void>(`/api/users/${id}/`, {
      method: "DELETE",
    });
  },

  resetUserPassword(id: number, password: string) {
    return request<{ message: string }>(`/api/users/${id}/reset-password/`, {
      method: "POST",
      body: JSON.stringify({ password }),
    });
  },
};
