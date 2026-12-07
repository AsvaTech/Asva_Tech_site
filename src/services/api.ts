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

export const INQUIRY_STATUSES = ["New", "Approved", "Accepted", "Rejected", "Converted"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

const VALID_INQUIRY_TRANSITIONS: Record<InquiryStatus, readonly InquiryStatus[]> = {
  New: ["New", "Approved"],
  Approved: ["Approved", "Accepted", "Rejected"],
  Accepted: ["Accepted", "Converted"],
  Rejected: ["Rejected"],
  Converted: ["Converted"],
};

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
  payment_percentage?: number;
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
  throw new Error("Choose a valid project lifecycle stage.");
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

function normalizeInquiry(value: unknown): Inquiry {
  const inquiry = unwrapObject(value, ["inquiry", "data"]);
  const id = field(inquiry, ["id", "inquiry_id", "inquiryId"]);
  if ((typeof id !== "string" && typeof id !== "number") || !String(id).trim()) {
    throw new Error("The server returned an inquiry without an ID.");
  }
  const rawStatus = String(field(inquiry, ["status", "inquiry_status", "inquiryStatus"]) ?? "New").trim();
  const status = INQUIRY_STATUSES.includes(rawStatus as InquiryStatus) ? rawStatus as InquiryStatus : "New";
  const owner = field(inquiry, ["owner_founder", "ownerFounder", "assigned_founder", "assignedFounder"]);
  const alerts = field(inquiry, ["alert_status", "alertStatus", "notifications"]);
  return {
    ...(inquiry as unknown as Inquiry),
    id: String(id),
    reference_code: String(field(inquiry, ["reference_code", "referenceCode", "reference"]) ?? id),
    name: String(field(inquiry, ["name", "client_name", "clientName", "full_name", "fullName"]) ?? ""),
    email: String(field(inquiry, ["email", "client_email", "clientEmail"]) ?? ""),
    phone: String(field(inquiry, ["phone", "client_phone", "clientPhone", "whatsapp"]) ?? ""),
    project_type: String(field(inquiry, ["project_type", "projectType", "service", "service_type", "serviceType"]) ?? ""),
    timeline: String(field(inquiry, ["timeline", "preferred_timeline", "preferredTimeline"]) ?? ""),
    description: String(field(inquiry, ["description", "brief", "message"]) ?? ""),
    status,
    owner_founder: typeof owner === "string" && owner.trim() ? normalizeFounderIdentity(owner) : null,
    budget_range: String(field(inquiry, ["budget_range", "budgetRange"]) ?? ""),
    created_at: String(field(inquiry, ["created_at", "createdAt", "submitted_at", "submittedAt"]) ?? ""),
    alert_status: isRecord(alerts) ? {
      email: String(field(alerts, ["email", "email_status", "emailStatus"]) ?? "unknown"),
      whatsapp: String(field(alerts, ["whatsapp", "whatsapp_status", "whatsappStatus"]) ?? "unknown"),
    } : undefined,
  };
}

function normalizeAdminProject(value: unknown): AdminProject {
  const project = unwrapObject(value, ["project", "data"]);
  const id = field(project, ["id", "project_id", "projectId"]);
  const payments = collectionItems<JsonRecord>(project, ["payments", "payment_history", "paymentHistory", "payment_records", "paymentRecords", "ledger"])
    .map((payment, index) => ({
      id: String(field(payment, ["id", "payment_id", "paymentId", "receipt_id", "receiptId"]) ?? `payment-${index + 1}`),
      amount: summaryNumber(field(payment, ["amount", "value", "payment_amount", "paymentAmount"])),
      date: String(field(payment, ["date", "payment_date", "paymentDate"]) ?? ""),
      mode: String(field(payment, ["mode", "method", "payment_method", "paymentMethod"]) ?? ""),
      note: String(field(payment, ["note", "description", "reference"]) ?? ""),
      founder: normalizeFounderIdentity(field(payment, ["founder", "owner_founder", "ownerFounder", "received_by", "receivedBy"])),
    }));
  if ((typeof id !== "string" && typeof id !== "number") || !String(id).trim()) {
    throw new Error("The server returned a project without an ID.");
  }
  const agreedAmount = summaryNumber(field(project, ["agreed_amount", "agreedAmount"]));
  const receivedReported = summaryNumber(field(project, ["received_amount", "receivedAmount"]));
  const receivedAmount = payments.length
    ? payments.reduce((total, payment) => total + payment.amount, 0)
    : receivedReported;
  const pendingReported = summaryNumber(field(project, ["pending_amount", "pendingAmount"]));
  return {
    ...(project as unknown as AdminProject),
    id: String(id),
    name: String(field(project, ["name", "project_name", "projectName"]) ?? ""),
    client_name: String(field(project, ["client_name", "clientName"]) ?? ""),
    owner_founder: normalizeFounderIdentity(field(project, ["owner_founder", "ownerFounder", "founder"])),
    status: (() => { try { return normalizeProjectStatus(field(project, ["status", "lifecycle", "stage"])); } catch { return "Beginning"; } })(),
    start_date: String(field(project, ["start_date", "startDate"]) ?? ""),
    target_end_date: String(field(project, ["target_end_date", "targetEndDate"]) ?? ""),
    agreed_amount: agreedAmount,
    received_amount: receivedAmount,
    pending_amount: payments.length ? Math.max(0, agreedAmount - receivedAmount) : pendingReported,
    payment_percentage: agreedAmount > 0 ? Math.min(100, Math.round((receivedAmount / agreedAmount) * 100)) : 0,
    payments,
  };
}

function cleanFounderEmail(value: string): string {
  const displayEmail = value.match(/\(([^()]*)\)\s*$/)?.[1];
  const raw = (displayEmail || value).trim().toLowerCase();
  const identity = normalizedKey(raw);
  const email = FOUNDER_EMAILS[identity] ?? raw;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new Error("Select a founder with a valid email address.");
  }
  return email;
}

function cleanProjectPayload(payload: Partial<AdminProject>): Partial<AdminProject> {
  const contractPayload = { ...payload };
  delete contractPayload.payment_percentage;
  const name = payload.name?.replace(/\s+/g, " ").trim();
  const clientName = payload.client_name?.replace(/\s+/g, " ").trim();
  const ownerFounder = payload.owner_founder === undefined ? "" : cleanFounderEmail(payload.owner_founder);
  const startDate = payload.start_date?.trim() ?? "";
  const targetEndDate = payload.target_end_date?.trim() ?? "";
  const status = payload.status === undefined ? undefined : normalizeProjectStatus(payload.status);
  const normalizedAmount = Number(String(payload.agreed_amount ?? "").trim().replace(/^0+(?=\d)/, ""));

  if (!name || !clientName || !ownerFounder || !startDate || !targetEndDate) {
    throw new Error("Complete the project name, client, owner, and both dates before saving.");
  }
  if (payload.agreed_amount === undefined || !Number.isFinite(normalizedAmount)) {
    throw new Error("Enter a valid agreed amount.");
  }
  if (!validIsoDate(startDate) || !validIsoDate(targetEndDate) || targetEndDate < startDate) {
    throw new Error("Enter valid project dates and ensure the target date is not before the start date.");
  }
  if (!status || !ADMIN_PROJECT_STATUSES.includes(status)) {
    throw new Error("Choose a valid project lifecycle stage.");
  }
  if (!Number.isFinite(normalizedAmount) || normalizedAmount < 0) {
    throw new Error("Enter a valid non-negative agreed amount.");
  }

  return {
    ...contractPayload,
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
    throw new Error("Enter a valid payment amount, date, and method.");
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
      "abhayp.asvatech@gmail.com": "Abhay Rajesh Patle",
      "shubham.asvatech@gmail.com": "Shubham Sharnagate",
      "mraniketpatil64@gmail.com": "Aniket Patil",
      "vedant.asvatech@gmail.com": "Vedant S. Kharabe",
    };

    return {
      id: typeof id === "string" || typeof id === "number" ? String(id) : `audit-${index}`,
      action: typeof action === "string" && action.trim() ? action : "Activity recorded",
      actor: founderNames[actor.toLowerCase()] ?? (actor || "Admin"),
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
        name: typeof name === "string" && name.trim() ? name : "Unnamed project",
        ...(typeof targetEndDate === "string" ? { target_end_date: targetEndDate } : {}),
      };
    });
}

export function parseAdminOverview(value: unknown): AdminOverview {
  if (!isRecord(value)) {
    throw new Error("The server returned an invalid dashboard summary.");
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
    inquiries: collectionItems<JsonRecord>(
      await request<unknown>("/api/admin/inquiries"),
      ["inquiries"],
    ).map(normalizeInquiry),
  }),
  updateInquiry: (
    id: string,
    payload: Partial<Pick<Inquiry, "status" | "owner_founder">>,
    current?: Pick<Inquiry, "status" | "owner_founder">,
  ) => {
    const status = payload.status ?? current?.status;
    if (!status || !INQUIRY_STATUSES.includes(status)) throw new Error("Choose a valid inquiry status.");
    if (current?.status && !VALID_INQUIRY_TRANSITIONS[current.status].includes(status)) {
      throw new Error(`Inquiry status cannot move from ${current.status} to ${status}.`);
    }
    const ownerValue = payload.owner_founder !== undefined ? payload.owner_founder : current?.owner_founder ?? null;
    const cleanPayload: Pick<Inquiry, "status" | "owner_founder"> = {
      status,
      owner_founder: typeof ownerValue === "string" && ownerValue.trim()
        ? cleanFounderEmail(ownerValue)
        : null,
    };
    return request<unknown>(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(cleanPayload),
    }).then((response) => {
      const inquiry = unwrapObject(response, ["inquiry", "data"]);
      const responseId = field(inquiry, ["id", "inquiry_id", "inquiryId"]);
      const responseStatus = field(inquiry, ["status"]);
      const responseOwner = field(inquiry, ["owner_founder", "ownerFounder"]);
      return {
        ...inquiry,
        id: String(responseId ?? id),
        status: typeof responseStatus === "string" && INQUIRY_STATUSES.includes(responseStatus as InquiryStatus)
          ? responseStatus as InquiryStatus
          : cleanPayload.status,
        owner_founder: typeof responseOwner === "string" ? normalizeFounderIdentity(responseOwner) : cleanPayload.owner_founder,
      } as unknown as Inquiry;
    });
  },
  logInquiryFollowUp: (id: string, payload: { channel: "call" | "message"; note: string }) => {
    const note = typeof payload.note === "string" ? payload.note.replace(/\s+/g, " ").trim() : "";
    const channel = payload.channel;
    if (!note || !["call", "message"].includes(channel)) {
      throw new Error("Add a follow-up note and choose a valid channel.");
    }
    return request<{ id: string }>(`/api/admin/inquiries/${encodeURIComponent(id)}/follow-ups`, {
      method: "POST",
      body: JSON.stringify({ channel, note }),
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
      throw new Error("Set both project dates before converting the inquiry.");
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
  getAdminProjects: async () => ({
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
