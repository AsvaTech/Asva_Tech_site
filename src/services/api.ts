import { API_BASE_URL } from "../config/env";

export { API_BASE_URL };

const REQUEST_TIMEOUT_MS = 20_000;
const TOTAL_REQUEST_TIMEOUT_MS = 45_000;
const MAX_REQUEST_ATTEMPTS = 3;
const RETRYABLE_STATUSES = new Set([408, 429, 500, 502, 503, 504]);

function wait(milliseconds: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem("asvatech_token");
}

export function setAuthToken(token: string) {
  localStorage.setItem("asvatech_token", token);
}

export function clearAuthToken() {
  localStorage.removeItem("asvatech_token");
}

function responseMessage(value: unknown): string {
  if (typeof value === "string") return value;
  if (!Array.isArray(value)) return "";
  return value
    .map((item) => {
      if (typeof item === "string" || typeof item === "number" || typeof item === "boolean") {
        return String(item);
      }
      if (item && typeof item === "object" && "msg" in item && typeof item.msg === "string") {
        return item.msg;
      }
      return "";
    })
    .filter(Boolean)
    .join(", ");
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError("API URL is not configured. Set VITE_API_URL in your .env file.", 0);
  }

  const token = getAuthToken();
  const method = (init?.method ?? "GET").toUpperCase();
  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const retrySafe = method === "GET"
    || headers.has("Idempotency-Key")
    || path === "/api/auth/login";
  const deadline = Date.now() + TOTAL_REQUEST_TIMEOUT_MS;
  let lastError: ApiError | null = null;

  for (let attempt = 0; attempt < MAX_REQUEST_ATTEMPTS && Date.now() < deadline; attempt += 1) {
    const controller = new AbortController();
    const remaining = deadline - Date.now();
    const timeout = window.setTimeout(
      () => controller.abort(),
      Math.min(REQUEST_TIMEOUT_MS, remaining),
    );

    try {
      const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers, signal: controller.signal });
      window.clearTimeout(timeout);
      const responseText = await res.text();
      let data: unknown = null;
      if (responseText.trim()) {
        try {
          data = JSON.parse(responseText);
        } catch {
          throw new ApiError("The server returned an invalid response.", res.status);
        }
      } else if (res.ok) {
        throw new ApiError("The server returned an empty response.", res.status);
      }
      if (!res.ok) {
        const body = data && typeof data === "object" ? data as Record<string, unknown> : {};
        const message = responseMessage(body.detail) || responseMessage(body.message);
        lastError = new ApiError(message || `Request failed (${res.status})`, res.status);
        if (!retrySafe || !RETRYABLE_STATUSES.has(res.status) || attempt === MAX_REQUEST_ATTEMPTS - 1) {
          throw lastError;
        }
      } else {
        return data as T;
      }
    } catch (error) {
      window.clearTimeout(timeout);
      if (error === lastError) throw error;
      if (error instanceof TypeError || controller.signal.aborted) {
        lastError = new ApiError(
          "The service is waking up or temporarily unavailable. We retried automatically—please try again in a moment.",
          0,
        );
      } else {
        throw error;
      }
      if (!retrySafe || attempt === MAX_REQUEST_ATTEMPTS - 1 || Date.now() >= deadline) {
        throw lastError;
      }
    }

    if (attempt < MAX_REQUEST_ATTEMPTS - 1 && Date.now() < deadline) {
      await wait(1000 * (attempt + 1));
    }
  }

  throw lastError ?? new ApiError("The API request timed out. Please try again.", 0);
}

export type InquiryPayload = {
  name: string;
  email: string;
  phone: string;
  project_type: string;
  timeline: string;
  description: string;
};

export type Inquiry = InquiryPayload & {
  id: string;
  reference_code: string;
  status: "New" | "Approved" | "Accepted" | "Rejected" | "Converted";
  budget_range?: string;
  owner_founder?: string | null;
  alert_status?: { email?: string; whatsapp?: string };
  created_at: string;
};

export type AdminProject = {
  id: string;
  name: string;
  client_name: string;
  status: "Beginning" | "In Progress" | "Completed";
  owner_founder: string;
  start_date: string;
  target_end_date: string;
  agreed_amount: number;
  received_amount: number;
  pending_amount: number;
  payments: Array<{
    id: string;
    amount: number;
    date: string;
    mode: string;
    note: string;
    founder: string;
  }>;
};

export type AdminTeamMember = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type AdminOverview = {
  counts: { beginning: number; in_progress: number; completed: number };
  overdue: AdminProject[];
  financials: { agreed: number; received: number; pending: number };
};

type ClientPortalEntry = {
  id?: string | number;
  name?: string;
  title?: string;
  status?: string;
  description?: string;
  service_category?: string;
  created_at?: string;
};

export const api = {
  health: () => request<{ status: string; service: string }>("/health"),
  register: (payload: { full_name: string; email: string; password: string; workspace?: string }) =>
    request<{ message: string; email: string; dev_otp?: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  verifyOtp: (payload: { email: string; otp: string; purpose?: string }) =>
    request<{ access_token: string; user: Record<string, unknown> }>("/api/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    request<{
      access_token?: string;
      requires_otp?: boolean;
      message?: string;
      dev_otp?: string;
      user?: Record<string, unknown>;
    }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  forgotPassword: (payload: { email: string }) =>
    request<{ message: string; dev_otp?: string }>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  resetPassword: (payload: { email: string; otp: string; new_password: string }) =>
    request<{ message: string }>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  me: () => request<{ user: Record<string, unknown>; whatsapp_only: string }>("/api/auth/me"),
  workspaceOverview: () =>
    request<{
      authenticated: boolean;
      user: string;
      workspace: string;
      whatsapp_only: string;
      stats: { active_projects: number; avg_progress_pct: number; founders_count: number };
      projects: Array<{ id: number; name: string; owner: string; progress: number; status: string }>;
      activity: string[];
    }>("/api/workspace/overview"),
  clientPortal: () =>
    request<{
      has_selected_project: boolean;
      user?: { name?: string; full_name?: string; email?: string };
      workspace?: string;
      projects?: ClientPortalEntry[];
      selected_projects?: ClientPortalEntry[];
      submitted_projects?: ClientPortalEntry[];
      proposals?: ClientPortalEntry[];
      selected_proposals?: ClientPortalEntry[];
      submitted_proposals?: ClientPortalEntry[];
      selected_project?: ClientPortalEntry | null;
    }>("/api/client/portal"),
  createProposal: (payload: {
    name: string;
    email: string;
    phone: string;
    service_category: string;
    budget_range: string;
    brief: string;
  }) =>
    request<{ id: number; status: string }>("/api/proposals", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  createInquiry: (payload: InquiryPayload, idempotencyKey: string) => {
    return request<{ id: string; reference_code: string; status: Inquiry["status"] }>("/api/inquiries", {
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
      body: JSON.stringify(payload),
    });
  },
  adminOverview: () => request<AdminOverview>("/api/admin/overview"),
  adminInquiries: () => request<{ inquiries: Inquiry[] }>("/api/admin/inquiries"),
  updateInquiry: (id: string, payload: Partial<Pick<Inquiry, "status" | "owner_founder">>) =>
    request<Inquiry>(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  logInquiryFollowUp: (id: string, payload: { channel: "call" | "message"; note: string }) =>
    request<{ id: string }>(`/api/admin/inquiries/${encodeURIComponent(id)}/follow-ups`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  retryInquiryAlert: (id: string, channel: "email" | "whatsapp") =>
    request<{ status: string }>(`/api/admin/inquiries/${encodeURIComponent(id)}/alerts/${channel}/retry`, {
      method: "POST",
    }),
  convertInquiry: (id: string, payload: { start_date: string; target_end_date: string; owner_founder: string }) =>
    request<AdminProject>(`/api/admin/inquiries/${encodeURIComponent(id)}/convert`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  adminProjects: () => request<{ projects: AdminProject[] }>("/api/admin/projects"),
  createAdminProject: (payload: Partial<AdminProject>) =>
    request<AdminProject>("/api/admin/projects", { method: "POST", body: JSON.stringify(payload) }),
  updateAdminProject: (id: string, payload: Partial<AdminProject>) =>
    request<AdminProject>(`/api/admin/projects/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteAdminProject: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/projects/${encodeURIComponent(id)}`, { method: "DELETE" }),
  addProjectPayment: (id: string, payload: Omit<AdminProject["payments"][number], "id">) =>
    request<AdminProject>(`/api/admin/projects/${encodeURIComponent(id)}/payments`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  adminTeam: () => request<{ members: AdminTeamMember[] }>("/api/admin/team"),
  createAdminTeamMember: (payload: Omit<AdminTeamMember, "id">) =>
    request<AdminTeamMember>("/api/admin/team", { method: "POST", body: JSON.stringify(payload) }),
  updateAdminTeamMember: (id: string, payload: Partial<AdminTeamMember>) =>
    request<AdminTeamMember>(`/api/admin/team/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteAdminTeamMember: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/team/${encodeURIComponent(id)}`, { method: "DELETE" }),
  updateAdminProfile: (payload: { name: string }) =>
    request<{ user: Record<string, unknown> }>("/api/admin/settings/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  adminAuditLogs: () => request<{ logs: Array<{ id: string; action: string; actor: string; created_at: string }> }>("/api/admin/audit-logs"),
  scopeProposal: (payload: { service_category: string; budget_range?: string; brief: string }) =>
    request<{
      estimated_timeline: string;
      recommended_stack: string[];
      execution_phases: string[];
      whatsapp_only: string;
    }>("/api/ai/scope-proposal", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  askAi: (question: string) =>
    request<{ answer: string; [key: string]: unknown }>("/api/ai/ask", {
      method: "POST",
      body: JSON.stringify({ question }),
    }),
};