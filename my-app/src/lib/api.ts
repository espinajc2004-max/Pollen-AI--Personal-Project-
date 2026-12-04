const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export class ApiError extends Error {
  status: number;
  errorCode?: string;
  fields?: Record<string, string[]>;

  constructor(status: number, body: { message?: unknown; errorCode?: string } | null) {
    const message = body?.message;
    super(typeof message === "string" ? message : `Request failed (${status})`);
    this.status = status;
    this.errorCode = body?.errorCode;
    if (message && typeof message === "object") this.fields = message as Record<string, string[]>;
  }
}

export function postJson<T>(path: string, body?: unknown): Promise<T> {
  return request<T>("POST", path, json(body));
}

export function postForm<T>(path: string, body: FormData): Promise<T> {
  return request<T>("POST", path, { body });
}

export function getJson<T>(path: string): Promise<T> {
  return request<T>("GET", path, {});
}

export async function getFile(path: string, name: string, type: string): Promise<File> {
  const res = await fetch(`${API_URL}/api${path}`, { credentials: "include" });
  if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => null));
  return new File([await res.blob()], name, { type });
}

export function patchJson<T = void>(path: string, body: unknown): Promise<T> {
  return request<T>("PATCH", path, json(body));
}

export function putJson<T = void>(path: string, body: unknown): Promise<T> {
  return request<T>("PUT", path, json(body));
}

export function deleteJson<T = void>(path: string): Promise<T> {
  return request<T>("DELETE", path, {});
}

const json = (body: unknown): RequestInit => ({
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

let leaving = false;

async function request<T>(method: string, path: string, init: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}/api${path}`, {
    ...init,
    method,
    credentials: "include",
  });
  if (res.status === 401 && !/^\/auth\/(sign-|token)/.test(path) && typeof window !== "undefined") {
    if (!leaving) {
      leaving = true;
      await fetch(`${API_URL}/api/auth/sign-out`, {
        method: "POST",
        credentials: "include",
      }).catch(() => {});
      window.location.replace("/login");
    }
    return new Promise<T>(() => {});
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}

export function errorMessage(error: Error) {
  if (!(error instanceof ApiError)) return "Can't reach the server. Check your connection and try again.";
  if (error.status === 429) return "Too many tries. Wait a few minutes, then try again.";
  return "Something went wrong on our side. Try again.";
}
