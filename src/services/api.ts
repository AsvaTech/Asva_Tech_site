import { API_BASE_URL } from "../config/env";
import enUS from "../locales";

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
    throw new ApiError(enUS.apiErrors.apiUrlMissing, 0);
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
          throw new ApiError(enUS.apiErrors.invalidResponse, res.status);
        }
      } else if (res.ok) {
        throw new ApiError(enUS.apiErrors.emptyResponse, res.status);
      }
      if (!res.ok) {
        const body = data && typeof data === "object" ? data as Record<string, unknown> : {};
        const message = responseMessage(body.detail) || responseMessage(body.message);
        lastError = new ApiError(message || enUS.apiErrors.requestFailed.replace("{status}", String(res.status)), res.status);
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
          enUS.apiErrors.serviceUnavailable,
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

  throw lastError ?? new ApiError(enUS.apiErrors.requestTimeout, 0);
}

export type InquiryPayload = {
  name: string;
  email: string;
  phone: string;
  project_type: string;
  timeline: string;
  description: string;
};

export const INQUIRY_STATUSES = ["New", "Approved", "Accepted", "Rejected", "Converted"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export type Inquiry = InquiryPayload & {
  id: string;
  reference_code: string;
  status: InquiryStatus;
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
  overdue: Array<{ id?: string | number; name: string; target_end_date?: string }>;
  financials: { agreed: number; received: number; pending: number };
};

export type AdminAuditLog = {
  id: string;
  action: string;
  actor: string;
  created_at: string;
};

const ADMIN_PROJECT_STATUSES = ["Beginning", "In Progress", "Completed"] as const;
const FOUNDER_EMAILS: Record<string, string> = {
  abhayrajeshpatle: "abhayp.asvatech@gmail.com",
  shubhamsharnagate: "shubham.asvatech@gmail.com",
  aniketpatil: "mraniketpatil64@gmail.com",
  vedantskharabe: "vedant.asvatech@gmail.com",
};

function normalizeProjectStatus(value: unknown): AdminProject["status"] {
  const key = String(value ?? "").trim().toLowerCase().replace(/[\s_-]+/g, "");
  if (key === "beginning") return "Beginning";
  if (key === "inprogress") return "In Progress";
  if (key === "completed") return "Completed";
  throw new Error(enUS.apiErrors.invalidProjectStatus);
}

function validIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function normalizeFounderIdentity(value: unknown): string {
  const raw = String(value ?? "").trim();
  const displayEmail = raw.match(/\(([^()]*)\)\s*$/)?.[1];
  const identity = (displayEmail || raw).trim();
  return FOUNDER_EMAILS[normalizedKey(identity)] ?? identity;
}

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizedKey(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function field(value: unknown, aliases: string[]): unknown {
  if (!isRecord(value)) return undefined;
  const keys = new Set(aliases.map(normalizedKey));
  const entry = Object.entries(value).find(([key]) => keys.has(normalizedKey(key)));
  return entry?.[1];
}

function nestedRecord(value: unknown, aliases: string[]): JsonRecord {
  const nested = field(value, aliases);
  return isRecord(nested) ? nested : {};
}

function unwrapObject(value: unknown, aliases: string[]): JsonRecord {
  let current = value;
  for (let depth = 0; depth < 4; depth += 1) {
    if (!isRecord(current)) break;
    const wrapped = aliases
      .map((alias) => field(current, [alias]))
      .find(isRecord);
    if (!wrapped) break;
    current = wrapped;
  }
  return isRecord(current) ? current : {};
}

function collectionItems<T>(value: unknown, aliases: string[]): T[] {
  const visited = new Set<unknown>();
  const findItems = (current: unknown, depth: number): T[] | null => {
    if (Array.isArray(current)) return current.filter(isRecord) as T[];
    if (!isRecord(current) || depth >= 5 || visited.has(current)) return null;
    visited.add(current);

    const wrappers = [...aliases, "items", "results", "data"];
    for (const wrapper of wrappers) {
      const nested = field(current, [wrapper]);
      if (Array.isArray(nested)) return nested.filter(isRecord) as T[];
    }
    for (const wrapper of wrappers) {
      const nested = field(current, [wrapper]);
      if (nested !== undefined && nested !== null) {
        const items = findItems(nested, depth + 1);
        if (items) return items;
      }
    }
    return null;
  };
  return findItems(value, 0) ?? [];
}

function normalizeProjects(value: unknown): AdminProject[] {
  return collectionItems<JsonRecord>(value, ["projects"]).map(normalizeAdminProject);
}

function normalizeAdminProject(value: unknown): AdminProject {
  const project = unwrapObject(value, ["project", "data"]);
  const id = field(project, ["id", "project_id", "projectId"]);
  const payments = collectionItems(project, ["payments", "payment_history", "paymentHistory", "payment_records", "paymentRecords", "ledger"]);
  if ((typeof id !== "string" && typeof id !== "number") || !String(id).trim()) {
    throw new Error(enUS.apiErrors.projectMissingId);
  }
  return {
    ...(project as unknown as AdminProject),
    id: String(id),
    name: String(field(project, ["name", "project_name", "projectName"]) ?? ""),
    client_name: String(field(project, ["client_name", "clientName"]) ?? ""),
    owner_founder: normalizeFounderIdentity(field(project, ["owner_founder", "ownerFounder", "founder"])),
    status: (() => { try { return normalizeProjectStatus(field(project, ["status", "lifecycle", "stage"])); } catch { return "Beginning"; } })(),
    start_date: String(field(project, ["start_date", "startDate"]) ?? ""),
    target_end_date: String(field(project, ["target_end_date", "targetEndDate"]) ?? ""),
    agreed_amount: summaryNumber(field(project, ["agreed_amount", "agreedAmount"])),
    received_amount: summaryNumber(field(project, ["received_amount", "receivedAmount"])),
    pending_amount: summaryNumber(field(project, ["pending_amount", "pendingAmount"])),
    payments: payments as AdminProject["payments"],
  };
}

function cleanFounderEmail(value: string): string {
  const displayEmail = value.match(/\(([^()]*)\)\s*$/)?.[1];
  const raw = (displayEmail || value).trim().toLowerCase();
  const identity = normalizedKey(raw);
  const email = FOUNDER_EMAILS[identity] ?? raw;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new Error(enUS.apiErrors.founderEmailRequired);
  }
  return email;
}

function cleanProjectPayload(payload: Partial<AdminProject>): Partial<AdminProject> {
  const name = payload.name?.replace(/\s+/g, " ").trim();
  const clientName = payload.client_name?.replace(/\s+/g, " ").trim();
  const ownerFounder = payload.owner_founder === undefined ? "" : cleanFounderEmail(payload.owner_founder);
  const startDate = payload.start_date?.trim() ?? "";
  const targetEndDate = payload.target_end_date?.trim() ?? "";
  const status = payload.status === undefined ? undefined : normalizeProjectStatus(payload.status);
  const normalizedAmount = Number(String(payload.agreed_amount ?? "").trim().replace(/^0+(?=\d)/, ""));

  if (!name || !clientName || !ownerFounder || !startDate || !targetEndDate) {
    throw new Error(enUS.apiErrors.projectDetailsRequired);
  }
  if (payload.agreed_amount === undefined || !Number.isFinite(normalizedAmount)) {
    throw new Error(enUS.apiErrors.validAmountRequired);
  }
  if (!validIsoDate(startDate) || !validIsoDate(targetEndDate) || targetEndDate < startDate) {
    throw new Error(enUS.apiErrors.validDatesRequired);
  }
  if (!status || !ADMIN_PROJECT_STATUSES.includes(status)) {
    throw new Error(enUS.apiErrors.invalidProjectStatus);
  }
  if (!Number.isFinite(normalizedAmount) || normalizedAmount < 0) {
    throw new Error(enUS.apiErrors.nonNegativeAmountRequired);
  }

  return {
    ...payload,
    name,
    client_name: clientName,
    owner_founder: ownerFounder,
    start_date: startDate,
    target_end_date: targetEndDate,
    // The admin API validates the canonical snake_case enum values.
    status: (status.toLowerCase().replace(/\s+/g, "_") as unknown) as AdminProject["status"],
    agreed_amount: normalizedAmount,
  };
}

function cleanPaymentPayload(payload: Omit<AdminProject["payments"][number], "id">): Omit<AdminProject["payments"][number], "id"> {
  const amount = Number(String(payload.amount).trim().replace(/^0+(?=\d)/, ""));
  const date = payload.date.trim();
  const mode = payload.mode.trim();
  if (!Number.isFinite(amount) || amount <= 0 || !validIsoDate(date) || !mode) {
    throw new Error(enUS.apiErrors.validPaymentRequired);
  }
  return { ...payload, amount, date, mode, founder: cleanFounderEmail(payload.founder), note: payload.note?.trim() ?? "" };
}

function normalizeTeamMembers(value: unknown): AdminTeamMember[] {
  return collectionItems<JsonRecord>(value, ["members", "team"]).flatMap((member, index) => {
    const id = field(member, ["id", "member_id", "memberId", "email"]);
    const name = field(member, ["name", "full_name", "fullName", "display_name", "displayName"]);
    const email = field(member, ["email", "work_email", "workEmail"]);
    const role = field(member, ["role", "title", "position"]);
    if (typeof name !== "string" || !name.trim()) return [];
    return [{
      id: typeof id === "string" || typeof id === "number" ? String(id) : `team-member-${index}`,
      name,
      email: typeof email === "string" ? email : "",
      role: typeof role === "string" ? role : "",
    }];
  });
}

function normalizeAuditLogs(value: unknown): AdminAuditLog[] {
  return collectionItems<JsonRecord>(value, ["logs", "audit_logs", "auditLogs"]).map((entry, index) => {
    const id = field(entry, ["id", "log_id", "logId"]);
    const action = field(entry, ["action", "event", "description", "activity"]);
    const actorAliases = [
      "actor",
      "actor_name",
      "actorName",
      "user_email",
      "userEmail",
      "founder_name",
      "founderName",
      "performed_by",
      "performedBy",
    ];
    const actorValue = actorAliases
      .map((alias) => field(entry, [alias]))
      .find((candidate) => (typeof candidate === "string" && Boolean(candidate.trim())) || isRecord(candidate));
    const nestedActorName = field(actorValue, ["name", "full_name", "display_name"]);
    const nestedActorEmail = field(actorValue, ["email", "user_email"]);
    const actor = typeof actorValue === "string"
      ? actorValue.trim()
      : typeof nestedActorName === "string" && nestedActorName.trim()
        ? nestedActorName.trim()
        : typeof nestedActorEmail === "string" ? nestedActorEmail.trim() : "";
    const timestampAliases = ["created_at", "timestamp", "createdAt", "date", "time"];
    const parsedTimestamp = timestampAliases
      .map((alias) => field(entry, [alias]))
      .filter((candidate): candidate is string | number => typeof candidate === "string" || typeof candidate === "number")
      .map((candidate) => new Date(typeof candidate === "number" && candidate < 1_000_000_000_000 ? candidate * 1000 : candidate))
      .find((candidate) => Number.isFinite(candidate.getTime()));
    const founderNames: Record<string, string> = {
      "abhayp.asvatech@gmail.com": enUS.admin.defaultFounderNames[0],
      "shubham.asvatech@gmail.com": enUS.admin.defaultFounderNames[1],
      "mraniketpatil64@gmail.com": enUS.admin.defaultFounderNames[2],
      "vedant.asvatech@gmail.com": enUS.admin.defaultFounderNames[3],
    };

    return {
      id: typeof id === "string" || typeof id === "number" ? String(id) : `audit-${index}`,
      action: typeof action === "string" && action.trim() ? action : enUS.apiErrors.activityRecorded,
      actor: founderNames[actor.toLowerCase()] ?? (actor || enUS.apiErrors.admin),
      created_at: parsedTimestamp?.toISOString() ?? "",
    };
  });
}

function summaryNumber(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value.replace(/[₹,\s]/g, ""));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function countValue(primary: unknown, fallback: unknown, aliases: string[]): number {
  const value = field(primary, aliases) ?? field(fallback, aliases);
  return summaryNumber(value);
}

function normalizeOverdue(value: unknown): AdminOverview["overdue"] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isRecord)
    .map((project) => {
      const id = field(project, ["id", "project_id", "projectId"]);
      const name = field(project, ["name", "project_name", "projectName", "title"]);
      const targetEndDate = field(project, [
        "target_end_date",
        "targetEndDate",
        "due_date",
        "dueDate",
        "deadline",
      ]);
      return {
        ...(typeof id === "string" || typeof id === "number" ? { id } : {}),
        name: typeof name === "string" && name.trim() ? name : enUS.apiErrors.unnamedProject,
        ...(typeof targetEndDate === "string" ? { target_end_date: targetEndDate } : {}),
      };
    });
}

export function parseAdminOverview(value: unknown): AdminOverview {
  if (!isRecord(value)) {
    throw new Error(enUS.apiErrors.invalidDashboardSummary);
  }

  const summary = unwrapObject(value, ["summary", "data"]);
  const counts = nestedRecord(summary, [
    "counts",
    "project_counts",
    "projectCounts",
    "stages",
    "project_stages",
    "projectStages",
    "status_counts",
    "statusCounts",
    "projects_by_status",
    "projectsByStatus",
    "project_status_counts",
    "projectStatusCounts",
    "project_summary",
    "projectSummary",
  ]);
  const financials = nestedRecord(summary, [
    "financials",
    "financial_summary",
    "financialSummary",
    "financial_overview",
    "financialOverview",
    "totals",
    "finance",
  ]);

  return {
    counts: {
      beginning: countValue(counts, summary, [
        "beginning",
        "beginning_projects",
        "beginningProjects",
        "beginning_project_count",
        "beginningProjectCount",
        "beginning_count",
        "beginningCount",
        "total_beginning",
        "totalBeginning",
        "projects_beginning",
        "projectsBeginning",
      ]),
      in_progress: countValue(counts, summary, [
        "in_progress",
        "inProgress",
        "in_progress_projects",
        "inProgressProjects",
        "in_progress_project_count",
        "inProgressProjectCount",
        "in_progress_count",
        "inProgressCount",
        "total_in_progress",
        "totalInProgress",
        "projects_in_progress",
        "projectsInProgress",
      ]),
      completed: countValue(counts, summary, [
        "completed",
        "completed_projects",
        "completedProjects",
        "completed_project_count",
        "completedProjectCount",
        "completed_count",
        "completedCount",
        "total_completed",
        "totalCompleted",
        "projects_completed",
        "projectsCompleted",
      ]),
    },
    financials: {
      agreed: summaryNumber(field(financials, [
        "agreed",
        "agreed_amount",
        "agreedAmount",
        "total_agreed",
        "totalAgreed",
        "total_agreed_amount",
        "totalAgreedAmount",
      ]) ?? field(summary, ["agreed", "agreed_amount", "agreedAmount", "total_agreed", "totalAgreed"])),
      received: summaryNumber(field(financials, [
        "received",
        "received_amount",
        "receivedAmount",
        "total_received",
        "totalReceived",
        "total_received_amount",
        "totalReceivedAmount",
      ]) ?? field(summary, ["received", "received_amount", "receivedAmount", "total_received", "totalReceived"])),
      pending: summaryNumber(field(financials, [
        "pending",
        "pending_amount",
        "pendingAmount",
        "total_pending",
        "totalPending",
        "total_pending_amount",
        "totalPendingAmount",
      ]) ?? field(summary, ["pending", "pending_amount", "pendingAmount", "total_pending", "totalPending"])),
    },
    overdue: normalizeOverdue(field(summary, [
      "overdue",
      "overdue_projects",
      "overdueProjects",
      "overdue_project_list",
      "overdueProjectList",
    ]) ?? field(counts, ["overdue", "overdue_projects", "overdueProjects"])),
  };
}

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
  createInquiry: (payload: Omit<InquiryPayload, "email"> & { email?: string }, idempotencyKey: string) => {
    return request<{ id: string; reference_code: string; status: Inquiry["status"] }>("/api/inquiries", {
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
      body: JSON.stringify(payload),
    });
  },
  adminOverview: async () => parseAdminOverview(await request<unknown>("/api/admin/overview")),
  adminInquiries: async () => ({
    inquiries: collectionItems<Inquiry>(
      await request<unknown>("/api/admin/inquiries"),
      ["inquiries"],
    ),
  }),
  updateInquiry: (id: string, payload: Partial<Pick<Inquiry, "status" | "owner_founder">>) => {
    const cleanPayload: Partial<Pick<Inquiry, "status" | "owner_founder">> = {};
    if (payload.status !== undefined) {
      if (!INQUIRY_STATUSES.includes(payload.status)) {
        throw new Error(enUS.apiErrors.unsupportedInquiryStatus);
      }
      cleanPayload.status = payload.status;
    }
    if (payload.owner_founder === null) {
      cleanPayload.owner_founder = null;
    } else if (typeof payload.owner_founder === "string" && payload.owner_founder.trim()) {
      cleanPayload.owner_founder = cleanFounderEmail(payload.owner_founder);
    }
    if (!Object.keys(cleanPayload).length) {
      throw new Error(enUS.apiErrors.inquiryUpdateRequired);
    }
    return request<unknown>(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(cleanPayload),
    }).then((response) => {
      const inquiry = unwrapObject(response, ["inquiry", "data"]);
      const responseId = field(inquiry, ["id", "inquiry_id", "inquiryId"]);
      return { ...inquiry, id: String(responseId ?? id), ...cleanPayload } as unknown as Inquiry;
    });
  },
  logInquiryFollowUp: (id: string, payload: { channel: "call" | "message"; note: string }) => {
    const note = payload.note.trim();
    if (!note || !["call", "message"].includes(payload.channel)) {
      throw new Error(enUS.apiErrors.followUpRequired);
    }
    return request<{ id: string }>(`/api/admin/inquiries/${encodeURIComponent(id)}/follow-ups`, {
      method: "POST",
      body: JSON.stringify({ channel: payload.channel, note }),
    });
  },
  retryInquiryAlert: (id: string, channel: "email" | "whatsapp") =>
    request<{ status: string }>(`/api/admin/inquiries/${encodeURIComponent(id)}/alerts/${channel}/retry`, {
      method: "POST",
    }),
  convertInquiry: (id: string, payload: { start_date: string; target_end_date: string; owner_founder?: string | null }) => {
    const cleanPayload: { start_date: string; target_end_date: string; owner_founder?: string } = {
      start_date: payload.start_date.trim(),
      target_end_date: payload.target_end_date.trim(),
    };
    if (!cleanPayload.start_date || !cleanPayload.target_end_date) {
      throw new Error(enUS.apiErrors.inquiryDatesRequired);
    }
    if (typeof payload.owner_founder === "string" && payload.owner_founder.trim()) {
      cleanPayload.owner_founder = cleanFounderEmail(payload.owner_founder);
    }
    return request<unknown>(`/api/admin/inquiries/${encodeURIComponent(id)}/convert`, {
      method: "POST",
      body: JSON.stringify(cleanPayload),
    }).then(normalizeAdminProject);
  },
  adminProjects: async () => ({
    projects: normalizeProjects(await request<unknown>("/api/admin/projects")),
  }),
  createAdminProject: async (payload: Partial<AdminProject>) =>
    normalizeAdminProject(await request<unknown>("/api/admin/projects", { method: "POST", body: JSON.stringify(cleanProjectPayload(payload)) })),
  updateAdminProject: async (id: string, payload: Partial<AdminProject>) =>
    normalizeAdminProject(await request<unknown>(`/api/admin/projects/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(cleanProjectPayload(payload)),
    })),
  deleteAdminProject: async (id: string) => ({
    ...(await request<{ deleted: boolean }>(`/api/admin/projects/${encodeURIComponent(id)}`, { method: "DELETE" })),
    id,
  }),
  addProjectPayment: async (id: string, payload: Omit<AdminProject["payments"][number], "id">) =>
    normalizeAdminProject(await request<unknown>(`/api/admin/projects/${encodeURIComponent(id)}/payments`, {
      method: "POST",
      body: JSON.stringify(cleanPaymentPayload(payload)),
    })),
  adminTeam: async () => ({
    members: normalizeTeamMembers(await request<unknown>("/api/admin/team")),
  }),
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
  adminAuditLogs: async () => ({
    logs: normalizeAuditLogs(await request<unknown>("/api/admin/audit-logs")),
  }),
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
