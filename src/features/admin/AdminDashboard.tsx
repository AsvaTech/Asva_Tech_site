import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, ClipboardList, Copy, Printer, RefreshCw, ShieldCheck, Users, X } from "lucide-react";
import { OFFICIAL_CHANNELS, WHATSAPP_ONLY } from "../../config/site";
import {
  api,
  INQUIRY_STATUSES,
  type AdminAuditLog,
  type AdminOverview,
  type AdminProject,
  type AdminTeamMember,
  type Inquiry,
} from "../../services/api";

type ModuleKey = "overview" | "inquiries" | "projects" | "team" | "settings" | "audit";
type ModuleStatus = { state: "idle" | "loading" | "success" | "error"; message?: string };

const initialStatuses: Record<ModuleKey, ModuleStatus> = {
  overview: { state: "idle" },
  inquiries: { state: "idle" },
  projects: { state: "idle" },
  team: { state: "idle" },
  settings: { state: "idle" },
  audit: { state: "idle" },
};

const tabs: Array<{ key: ModuleKey; label: string }> = [
  { key: "overview", label: "Dashboard Overview" },
  { key: "inquiries", label: "Inquiries" },
  { key: "projects", label: "Projects CRUD & Payments" },
  { key: "team", label: "Our Team CRUD" },
  { key: "settings", label: "Settings & Password" },
  { key: "audit", label: "Audit Logs" },
];

const defaultFounders: AdminTeamMember[] = [
  { id: "abhayp.asvatech@gmail.com", name: "Abhay Rajesh Patle", email: "abhayp.asvatech@gmail.com", role: "Founder" },
  { id: "shubham.asvatech@gmail.com", name: "Shubham Sharnagate", email: "shubham.asvatech@gmail.com", role: "Founder" },
  { id: "mraniketpatil64@gmail.com", name: "Aniket Patil", email: "mraniketpatil64@gmail.com", role: "Founder" },
  { id: "vedant.asvatech@gmail.com", name: "Vedant S. Kharabe", email: "vedant.asvatech@gmail.com", role: "Founder" },
];

function mergeFounderOptions(members: AdminTeamMember[]): AdminTeamMember[] {
  const options = [...defaultFounders];
  const normalize = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");

  for (const member of members) {
    const index = options.findIndex((founder) => (
      normalize(founder.email) === normalize(member.email || "")
      || normalize(founder.name) === normalize(member.name)
    ));
    if (index >= 0) {
      options[index] = {
        ...options[index],
        id: member.id || options[index].id,
        role: member.role || options[index].role,
      };
    } else {
      options.push(member);
    }
  }
  return options;
}

function founderOptionValue(value: string, options: AdminTeamMember[]): string {
  const rawValue = value.trim();
  const emailInLabel = rawValue.match(/\(([^()]*)\)\s*$/)?.[1];
  const lookup = (emailInLabel || rawValue).trim().toLowerCase();
  const founder = options.find((member) => (
    member.email.trim().toLowerCase() === lookup
    || member.name.trim().toLowerCase() === rawValue.toLowerCase()
  ));
  return founder?.email || (lookup.includes("@") ? lookup : "");
}

function isAdminProject(value: unknown): value is AdminProject {
  return typeof value === "object" && value !== null
    && "id" in value && typeof value.id === "string"
    && "payments" in value && Array.isArray(value.payments);
}

function isInquiry(value: unknown): value is Inquiry {
  return typeof value === "object" && value !== null
    && "id" in value && (typeof value.id === "string" || typeof value.id === "number")
    && "status" in value && typeof value.status === "string";
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : "The request could not be completed.";
}

function money(value: number) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function inquiryStatusClass(status: Inquiry["status"]) {
  if (status === "Accepted" || status === "Converted") return "bg-emerald-100 text-emerald-800";
  if (status === "Approved") return "bg-blue-100 text-blue-800";
  if (status === "Rejected") return "bg-rose-100 text-rose-800";
  return "bg-amber-100 text-amber-900";
}

export function AdminDashboard({ founderName, onSignOut }: { founderName: string; onSignOut: () => void }) {
  const [activeTab, setActiveTab] = useState<ModuleKey>("overview");
  const [statuses, setStatuses] = useState(initialStatuses);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [members, setMembers] = useState<AdminTeamMember[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [savedProjectId, setSavedProjectId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ project: AdminProject; payment: AdminProject["payments"][number]; totalReceived: number } | null>(null);

  const handleProjectSaved = (message: string, projectId?: string) => {
    setSaveNotice(message);
    setSavedProjectId(projectId ?? null);
    setActiveTab("overview");
  };

  const setStatus = (key: ModuleKey, next: ModuleStatus) => {
    setStatuses((current) => ({ ...current, [key]: next }));
  };

  const load = async (key: ModuleKey) => {
    setStatus(key, { state: "loading" });
    try {
      if (key === "overview") {
        const response = await api.adminOverview();
        setOverview(response);
      }
      if (key === "inquiries") {
        const response = await api.adminInquiries();
        setInquiries(response.inquiries);
      }
      if (key === "projects") {
        const response = await api.adminProjects();
        setProjects(response.projects);
      }
      if (key === "team") {
        const response = await api.adminTeam();
        setMembers(response.members);
      }
      if (key === "audit") {
        const response = await api.adminAuditLogs();
        setAuditLogs(response.logs);
      }
      setStatus(key, { state: "success" });
    } catch (error) {
      setStatus(key, { state: "error", message: messageOf(error) });
    }
  };

  useEffect(() => {
    void load("overview");
  }, []);

  useEffect(() => {
    if (activeTab === "inquiries") {
      void Promise.all([load("inquiries"), load("team"), load("overview")]);
    } else if (activeTab === "projects") {
      void Promise.all([load("projects"), load("team")]);
    } else if (activeTab !== "overview" && activeTab !== "settings") {
      void load(activeTab);
    }
  }, [activeTab]);

  const refreshCurrentTab = () => {
    const modules: ModuleKey[] = activeTab === "overview"
      ? ["overview", "inquiries"]
      : activeTab === "inquiries"
        ? ["inquiries", "team", "overview"]
        : activeTab === "projects"
          ? ["projects", "team"]
        : [activeTab];
    void Promise.all(modules.map(load));
  };

  const run = async (key: ModuleKey, action: () => Promise<unknown>, reload: ModuleKey[] = [key], onSuccess?: (result: unknown) => void): Promise<boolean> => {
    setStatus(key, { state: "loading" });
    try {
      const result = await action();
      if (isAdminProject(result)) {
        setProjects((current) => current.some((project) => project.id === result.id)
          ? current.map((project) => project.id === result.id ? result : project)
          : [result, ...current]);
      } else if (isInquiry(result)) {
        setInquiries((current) => current.map((inquiry) => inquiry.id === String(result.id)
          ? { ...inquiry, ...result, id: String(result.id) } as Inquiry
          : inquiry));
      } else if (typeof result === "object" && result !== null && "deleted" in result && result.deleted === true && "id" in result) {
        setProjects((current) => current.filter((project) => project.id !== String(result.id)));
      }
      onSuccess?.(result);
      setStatus(key, { state: "success", message: "Changes saved." });
      await Promise.all(reload.map((module) => load(module)));
      return true;
    } catch (error) {
      setStatus(key, { state: "error", message: messageOf(error) });
      return false;
    }
  };

  const moduleStatus = statuses[activeTab];

  return (
    <main className="page-canvas min-h-screen">
      <div className="mx-auto max-w-7xl px-5 pb-12">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-blue-100 py-4">
          <div className="flex items-center gap-3">
            <a href="/" aria-label="AsvaTech home" className="rounded-lg bg-white/90 px-2 py-1">
              <img src="/asvatech-logo.png" alt="AsvaTech" className="h-9 w-auto object-contain" />
            </a>
            <div>
              <p className="section-label">Founder admin</p>
              <p className="text-sm font-bold text-slate-800">{founderName}</p>
            </div>
          </div>
          <button type="button" className="btn-outline" onClick={onSignOut}>Sign out</button>
        </header>

        <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Admin modules">
          {tabs.map((tab) => (
            <button key={tab.key} type="button" role="tab" aria-selected={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
                className={`min-h-11 shrink-0 rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${activeTab === tab.key ? "border-blue-800 bg-[#163B70] text-white" : "border-slate-200 bg-white/90 text-slate-700 hover:border-blue-300 hover:bg-blue-50"}`}>
              {tab.label}
            </button>
          ))}
          <button type="button" disabled={activeTab === "settings"} onClick={() => activeTab !== "settings" && refreshCurrentTab()} className="btn-outline ml-auto" aria-label="Refresh current module">
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
        {moduleStatus.state === "error" && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
            <p>{moduleStatus.message}</p>
            <button type="button" className="btn-outline" onClick={() => void load(activeTab)}>Retry</button>
          </div>
        )}
        {moduleStatus.message && moduleStatus.state === "success" && (
          <p role="status" className="asva-pop-in mt-3 text-sm font-bold text-emerald-700">{moduleStatus.message}</p>
        )}
        {moduleStatus.state === "loading" && <p className="mt-5 text-sm font-semibold text-slate-600" aria-live="polite">Loading {activeTab}â€¦</p>}
        {saveNotice && <div role="status" className="asva-pop-in mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-800"><span>{saveNotice} Dashboard Overview is showing the refreshed summary.</span><div className="flex flex-wrap gap-2"><button type="button" className="btn-outline" onClick={() => { setSaveNotice(null); setActiveTab("projects"); }}>Stay in Projects CRUD &amp; Payments</button>{savedProjectId && <button type="button" className="btn-outline" onClick={() => { setSaveNotice(null); setActiveTab("projects"); window.setTimeout(() => document.getElementById(`project-${savedProjectId}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 80); }}>Open updated project</button>}<button type="button" className="btn-outline" onClick={() => setSaveNotice(null)}>Dismiss</button></div></div>}

        {activeTab === "overview" && (
          <section className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ["Beginning", overview?.counts.beginning],
                ["In Progress", overview?.counts.in_progress],
                ["Completed", overview?.counts.completed],
              ].map(([label, count]) => <article key={label} className="card p-5"><p className="text-sm text-slate-600">{label} projects</p><p className="mt-2 text-3xl font-black text-slate-900">{count ?? "â€”"}</p></article>)}
            </div>
            <div className="grid gap-5 lg:grid-cols-2">
              <article className="card p-6">
                <h2 className="font-black">Financial summary</h2>
                <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                  <div><dt className="text-slate-500">Agreed</dt><dd className="mt-1 font-black">{overview ? money(overview.financials.agreed) : "â€”"}</dd></div>
                  <div><dt className="text-slate-500">Received</dt><dd className="mt-1 font-black text-emerald-700">{overview ? money(overview.financials.received) : "â€”"}</dd></div>
                  <div><dt className="text-slate-500">Pending</dt><dd className="mt-1 font-black text-[#BE185D]">{overview ? money(overview.financials.pending) : "â€”"}</dd></div>
                </dl>
              </article>
              <article className="card p-6">
                <h2 className="flex items-center gap-2 font-black"><ShieldCheck size={18} className="text-[#BE185D]" /> Overdue projects</h2>
                {overview?.overdue.length ? <ul className="mt-4 space-y-2">{overview.overdue.map((project) => <li key={project.id ?? project.name} className="rounded-lg border border-pink-100 bg-pink-50/60 p-3 text-sm"><b>{project.name}</b>{project.target_end_date && <span className="block text-slate-600">Target end: {project.target_end_date}</span>}</li>)}</ul> : <p className="mt-3 text-sm text-slate-600">{overview ? "No overdue projects." : "Summary is not available yet."}</p>}
              </article>
            </div>
          </section>
        )}

        {activeTab === "inquiries" && <InquiryQueue inquiries={inquiries} members={members} refresh={refreshCurrentTab} run={run} loaded={statuses.inquiries.state === "success"} />}
        {activeTab === "projects" && <ProjectsModule projects={projects} members={members} run={run} loaded={statuses.projects.state === "success"} onSaved={handleProjectSaved} onReceipt={setReceipt} />}
        {activeTab === "team" && <TeamModule members={members} run={run} />}
        {activeTab === "settings" && <SettingsModule founderName={founderName} run={run} />}
        {activeTab === "audit" && (
          <section className="card mt-6 p-6">
            <h2 className="flex items-center gap-2 font-black"><ClipboardList size={18} className="text-blue-700" /> Read-only audit log</h2>
            <div className="mt-4 divide-y divide-slate-100">{auditLogs.map((entry) => {
              const timestamp = new Date(entry.created_at);
              const formattedTimestamp = Number.isFinite(timestamp.getTime())
                ? timestamp.toLocaleString()
                : "Time unavailable";
              return <article key={entry.id} className="grid gap-1 py-3 text-sm sm:grid-cols-[1fr_auto]">
                <p><b>{entry.action || "Activity recorded"}</b><span className="ml-2 text-slate-600">by {entry.actor || "System"}</span></p>
                <time className="text-slate-500">{formattedTimestamp}</time>
              </article>;
            })}</div>
            {!auditLogs.length && statuses.audit.state === "success" && <p className="mt-4 text-sm text-slate-600">No audit entries are available.</p>}
          </section>
        )}
      </div>
      {receipt && <PaymentReceiptModal project={receipt.project} payment={receipt.payment} totalReceived={receipt.totalReceived} close={() => setReceipt(null)} />}
    </main>
  );
}

function InquiryQueue({ inquiries, members, refresh, run, loaded }: {
  inquiries: Inquiry[];
  members: AdminTeamMember[];
  refresh: () => void;
  run: (key: ModuleKey, action: () => Promise<unknown>, reload?: ModuleKey[]) => Promise<boolean>;
  loaded: boolean;
}) {
  const [followUps, setFollowUps] = useState<Record<string, string>>({});
  const [convertDates, setConvertDates] = useState<Record<string, { start_date: string; target_end_date: string }>>({});
  const founderOptions = mergeFounderOptions(members).filter((member) => member.email.includes("@"));
  return (
    <section className="mt-6 space-y-4">
      {!inquiries.length && loaded && <p className="card p-6 text-sm text-slate-600">No inquiries are available yet.</p>}
      {inquiries.map((item) => (
        <article key={item.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p aria-label={`Inquiry reference ${item.reference_code || item.id}`} className="font-mono text-xs font-black text-blue-800">{item.reference_code || item.id}</p>
              <h2 className="mt-1 font-black">{item.name} Â· {item.project_type}</h2>
              <p className="text-sm text-slate-600">{item.email} Â· {item.phone}</p>
              <p className="mt-2 text-sm text-slate-700">{item.description || "No description provided."}</p>
              <p className="mt-1 text-xs text-slate-500">
                {item.budget_range ? `${item.budget_range} Â· ` : ""}{item.timeline} Â· {new Date(item.created_at).toLocaleString()}
              </p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${inquiryStatusClass(item.status)}`}>{item.status}</span>
          </div>
          <div className="mt-4 grid gap-3 border-t border-blue-100 pt-4 md:grid-cols-2">
            <label className="text-xs font-bold text-slate-600">Assign founder
              <select className="input mt-1" value={founderOptionValue(item.owner_founder ?? "", founderOptions)} onChange={(event) => void run("inquiries", () => api.updateInquiry(item.id, { owner_founder: event.target.value || null }), ["inquiries"])}>
                <option value="">Unassigned</option>{founderOptions.map((member) => <option key={member.id} value={member.email}>{member.name} ({member.email})</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">Inquiry status
              <select className="input mt-1" value={item.status} onChange={(event) => void run("inquiries", () => api.updateInquiry(item.id, { status: event.target.value as Inquiry["status"] }), ["inquiries"])}>
                {INQUIRY_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <div className="flex flex-wrap items-end gap-2">
              {item.status === "New" && <button type="button" className="btn-primary" onClick={() => void run("inquiries", () => api.updateInquiry(item.id, { status: "Approved" }), ["inquiries"])}>Approve</button>}
              {item.status === "Approved" && <button type="button" className="btn-primary" onClick={() => void run("inquiries", () => api.updateInquiry(item.id, { status: "Accepted" }), ["inquiries"])}>Accept</button>}
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {(["email", "whatsapp"] as const).map((channel) => <span key={channel} className="rounded-lg border border-slate-200 bg-white/80 px-3 py-2">{channel}: {item.alert_status?.[channel] ?? "unknown"}{item.alert_status?.[channel] === "failed" && <button className="ml-2 font-bold text-blue-700 underline" onClick={() => void run("inquiries", () => api.retryInquiryAlert(item.id, channel), ["inquiries"])}>Retry</button>}</span>)}
            </div>
            <form className="flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); const note = followUps[item.id]?.trim(); if (note) void run("inquiries", () => api.logInquiryFollowUp(item.id, { channel: "message", note }), ["inquiries"]); }}>
              <input className="input min-w-0 flex-1" placeholder="Follow-up note" value={followUps[item.id] ?? ""} onChange={(event) => setFollowUps((state) => ({ ...state, [item.id]: event.target.value }))} />
              <button className="btn-outline" type="submit">Msg Logged</button>
              <button className="btn-outline" type="button" onClick={() => { const note = followUps[item.id]?.trim(); if (note) void run("inquiries", () => api.logInquiryFollowUp(item.id, { channel: "call", note }), ["inquiries"]); }}>Call Logged</button>
            </form>
          </div>
          {item.status === "Accepted" && <form className="mt-4 flex flex-wrap items-end gap-3 border-t border-blue-100 pt-4" onSubmit={(event) => { event.preventDefault(); const dates = convertDates[item.id] ?? { start_date: "", target_end_date: "" }; void run("inquiries", () => api.convertInquiry(item.id, { ...dates, owner_founder: founderOptionValue(item.owner_founder ?? "", founderOptions) || null }), ["inquiries", "projects", "overview"]); }}>
            <label className="text-xs font-bold">Start date<input className="input mt-1" required type="date" onChange={(event) => setConvertDates((state) => ({ ...state, [item.id]: { ...(state[item.id] ?? { start_date: "", target_end_date: "" }), start_date: event.target.value } }))} /></label>
            <label className="text-xs font-bold">Target end date<input className="input mt-1" required type="date" onChange={(event) => setConvertDates((state) => ({ ...state, [item.id]: { ...(state[item.id] ?? { start_date: "", target_end_date: "" }), target_end_date: event.target.value } }))} /></label>
            <button className="btn-primary" type="submit">Set dates &amp; create project <ArrowRight size={16} /></button>
          </form>}
        </article>
      ))}
      <button type="button" onClick={refresh} className="btn-outline"><RefreshCw size={16} /> Refresh queue</button>
    </section>
  );
}

function ProjectsModule({ projects, members, run, loaded, onSaved, onReceipt }: {
  projects: AdminProject[];
  members: AdminTeamMember[];
  run: (key: ModuleKey, action: () => Promise<unknown>, reload?: ModuleKey[], onSuccess?: (result: unknown) => void) => Promise<boolean>;
  loaded: boolean;
  onSaved: (message: string, projectId?: string) => void;
  onReceipt: (receipt: { project: AdminProject; payment: AdminProject["payments"][number]; totalReceived: number }) => void;
}) {
  const emptyProject = () => ({ name: "", client_name: "", owner_founder: "", start_date: "", target_end_date: "", status: "Beginning" as AdminProject["status"], agreed_amount: 0 });
  const [newProject, setNewProject] = useState(emptyProject);
  const [projectDrafts, setProjectDrafts] = useState<Record<string, Pick<AdminProject, "name" | "client_name" | "owner_founder" | "start_date" | "target_end_date" | "status" | "agreed_amount">>>({});
  const [payments, setPayments] = useState<Record<string, { amount: number; date: string; mode: string; note: string; founder: string }>>({});
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<"All" | AdminProject["status"]>("All");
  const [founderFilter, setFounderFilter] = useState("All");
  const reload = ["projects", "overview"] as ModuleKey[];
  const founderOptions = mergeFounderOptions(members).filter((member) => member.email.includes("@"));
  const financials = useMemo(() => projects.reduce((totals, project) => {
    const ledgerReceived = project.payments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const received = project.payments.length ? ledgerReceived : Number(project.received_amount || 0);
    totals.agreed += Number(project.agreed_amount || 0);
    totals.received += received;
    return totals;
  }, { agreed: 0, received: 0 }), [projects]);
  const visibleProjects = projects.filter((project) => {
    const query = search.trim().toLowerCase();
    return (!query || `${project.name} ${project.client_name}`.toLowerCase().includes(query))
      && (stageFilter === "All" || project.status === stageFilter)
      && (founderFilter === "All" || founderOptionValue(project.owner_founder, founderOptions) === founderFilter);
  });
  const cloneProject = (project: AdminProject) => {
    setNewProject({ name: `${project.name} (Copy)`, client_name: project.client_name, owner_founder: founderOptionValue(project.owner_founder, founderOptions), start_date: project.start_date, target_end_date: project.target_end_date, status: project.status, agreed_amount: project.agreed_amount });
    document.getElementById("create-project-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const deadline = (project: AdminProject) => {
    if (project.status === "Completed") return { label: "Completed", className: "admin-deadline-completed" };
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const start = new Date(`${project.start_date}T00:00:00`);
    const target = new Date(`${project.target_end_date}T00:00:00`);
    if (!project.start_date || !project.target_end_date || !Number.isFinite(start.getTime()) || !Number.isFinite(target.getTime()) || target < start) return { label: "Deadline unavailable", className: "admin-deadline-unknown" };
    if (today < start) return { label: "On Track", className: "admin-deadline-track" };
    const daysLeft = Math.ceil((target.getTime() - today.getTime()) / 86400000);
    if (daysLeft < 0) return { label: "Overdue", className: "admin-deadline-overdue" };
    if (daysLeft <= 7) return { label: "Due Soon", className: "admin-deadline-soon" };
    return { label: "On Track", className: "admin-deadline-track" };
  };
  const filterButton = (label: string, active: boolean, onClick: () => void) => <button key={label} type="button" aria-pressed={active} onClick={onClick} className={`case-study-filter ${active ? "is-active" : ""}`}>{label}</button>;
  return (
    <section className="mt-6 space-y-4">
      <div className="card grid gap-3 p-5 sm:grid-cols-3" aria-label="Projects financial summary">
        <div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Total Agreed</p><p className="mt-1 text-2xl font-black">{money(financials.agreed)}</p></div>
        <div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Total Received</p><p className="mt-1 text-2xl font-black text-emerald-700">{money(financials.received)}</p></div>
        <div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Total Pending</p><p className="mt-1 text-2xl font-black text-[#BE185D]">{money(Math.max(0, financials.agreed - financials.received))}</p></div>
      </div>
      <form id="create-project-form" className="card grid gap-3 p-5 md:grid-cols-3" onSubmit={(event) => { event.preventDefault(); void run("projects", () => api.createAdminProject(newProject), reload).then((saved) => { if (saved) { setNewProject(emptyProject()); onSaved("Project created successfully."); } }); }}>
        <h2 className="md:col-span-3 font-black">Create project</h2>
        <input className="input" required placeholder="Project name" value={newProject.name} onChange={(event) => setNewProject({ ...newProject, name: event.target.value })} />
        <input className="input" required placeholder="Client name" value={newProject.client_name} onChange={(event) => setNewProject({ ...newProject, client_name: event.target.value })} />
        <select className="input" required value={newProject.owner_founder} onChange={(event) => setNewProject({ ...newProject, owner_founder: event.target.value })}><option value="">Assign founder</option>{founderOptions.map((member) => <option key={member.id} value={member.email}>{member.name} ({member.email})</option>)}</select>
        <select className="input" value={newProject.status} onChange={(event) => setNewProject({ ...newProject, status: event.target.value as AdminProject["status"] })}>{["Beginning", "In Progress", "Completed"].map((status) => <option key={status}>{status}</option>)}</select>
        <input className="input" required type="date" aria-label="Project start date" value={newProject.start_date} onChange={(event) => setNewProject({ ...newProject, start_date: event.target.value })} />
        <input className="input" required min={newProject.start_date || undefined} type="date" aria-label="Project target end date" value={newProject.target_end_date} onChange={(event) => setNewProject({ ...newProject, target_end_date: event.target.value })} />
        <input className="input" required min="0" type="number" aria-label="Agreed amount" value={newProject.agreed_amount} onChange={(event) => setNewProject({ ...newProject, agreed_amount: Number(event.target.value) })} />
        <button className="btn-primary md:col-span-3" type="submit">Create project</button>
      </form>
      <div className="card space-y-3 p-5">
        <input className="input" type="search" placeholder="Search project or client" aria-label="Search project or client" value={search} onChange={(event) => setSearch(event.target.value)} />
        <div className="flex flex-wrap gap-2" aria-label="Filter by lifecycle">{(["All", "Beginning", "In Progress", "Completed"] as const).map((stage) => filterButton(stage, stageFilter === stage, () => setStageFilter(stage)))}</div>
        <div className="flex flex-wrap gap-2" aria-label="Filter by founder">{["All", ...defaultFounders.map((member) => member.email)].map((email) => { const member = defaultFounders.find((item) => item.email === email); const label = member?.name ?? email; return filterButton(label, founderFilter === email, () => setFounderFilter(email)); })}</div>
      </div>
      {!projects.length && loaded && <p className="card p-6 text-sm text-slate-600">No client projects have been saved yet.</p>}
      {projects.length > 0 && visibleProjects.length === 0 && <p className="card p-5 text-sm text-slate-600">No projects match these filters.</p>}
      {visibleProjects.map((project) => {
        const initialDraft = { name: project.name, client_name: project.client_name, owner_founder: project.owner_founder, start_date: project.start_date, target_end_date: project.target_end_date, status: project.status, agreed_amount: project.agreed_amount };
        const draft = projectDrafts[project.id] ?? { ...initialDraft, owner_founder: founderOptionValue(initialDraft.owner_founder, founderOptions) };
        const updateDraft = (values: Partial<typeof draft>) => setProjectDrafts((current) => ({ ...current, [project.id]: { ...(current[project.id] ?? initialDraft), ...values } }));
        const payment = payments[project.id] ?? { amount: 0, date: "", mode: "Bank transfer", note: "", founder: founderOptionValue(project.owner_founder, founderOptions) };
        const badge = deadline(project);
        const received = project.payments.length ? project.payments.reduce((sum, item) => sum + Number(item.amount || 0), 0) : project.received_amount;
        const remaining = Math.max(0, Number(project.agreed_amount || 0) - Number(received || 0));
        return <article id={`project-${project.id}`} key={project.id} className="card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-black text-slate-900">{project.name}</h2><p className="text-sm text-slate-600">{project.client_name} ? {project.owner_founder}</p><p className="mt-1 text-xs text-slate-500">Timeline: {project.start_date} ? {project.target_end_date}</p></div><div className="flex flex-wrap gap-2"><span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-900">{project.status}</span><span className={`rounded-full px-3 py-1 text-xs font-bold ${badge.className}`}>{badge.label}</span></div></div>
          <form className="grid gap-3 border-b border-blue-100 pb-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={(event) => { event.preventDefault(); void run("projects", () => api.updateAdminProject(project.id, draft), reload).then((saved) => { if (saved) { setProjectDrafts((current) => { const next = { ...current }; delete next[project.id]; return next; }); onSaved(`${project.name} saved successfully.`, project.id); } }); }}>
            <label className="text-xs font-bold">Project name<input className="input mt-1" required value={draft.name} onChange={(event) => updateDraft({ name: event.target.value })} /></label><label className="text-xs font-bold">Client name<input className="input mt-1" required value={draft.client_name} onChange={(event) => updateDraft({ client_name: event.target.value })} /></label>
            <label className="text-xs font-bold">Owner founder<select className="input mt-1" required value={founderOptionValue(draft.owner_founder, founderOptions)} onChange={(event) => updateDraft({ owner_founder: event.target.value })}><option value="">Assign founder</option>{founderOptions.map((member) => <option key={member.id} value={member.email}>{member.name} ({member.email})</option>)}</select></label><label className="text-xs font-bold">Lifecycle<select className="input mt-1" value={draft.status} onChange={(event) => updateDraft({ status: event.target.value as AdminProject["status"] })}>{["Beginning", "In Progress", "Completed"].map((status) => <option key={status}>{status}</option>)}</select></label>
            <label className="text-xs font-bold">Start date<input className="input mt-1" required type="date" value={draft.start_date} onChange={(event) => updateDraft({ start_date: event.target.value })} /></label><label className="text-xs font-bold">Target end date<input className="input mt-1" required min={draft.start_date || undefined} type="date" value={draft.target_end_date} onChange={(event) => updateDraft({ target_end_date: event.target.value })} /></label>
            <label className="text-xs font-bold">Agreed amount<input className="input mt-1" required type="number" min="0" value={draft.agreed_amount} onChange={(event) => updateDraft({ agreed_amount: Number(event.target.value) })} /></label><div className="flex flex-wrap items-end gap-2"><div className="min-w-0 flex-1 rounded-lg bg-blue-50/70 p-3 text-sm"><p>Received: {money(received)}</p><p className="font-bold text-[#BE185D]">Remaining Balance: {money(remaining)}</p>{remaining === 0 && <p className="font-bold text-emerald-700">Settled</p>}</div><button className="btn-primary" type="submit">Save changes</button></div>
          </form>
          <details className="mt-4 border-t border-blue-100 pt-3"><summary className="cursor-pointer text-sm font-bold text-blue-800">Add financial ledger entry</summary>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm"><span className="font-bold">Remaining Balance: {money(remaining)}</span>{remaining === 0 ? <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">Settled</span> : <><button type="button" className="btn-outline" onClick={() => setPayments({ ...payments, [project.id]: { ...payment, amount: remaining } })}>Prefill remaining</button><button type="button" className="btn-outline" onClick={() => setPayments({ ...payments, [project.id]: { ...payment, amount: Math.round(remaining * 0.5 * 100) / 100 } })}>Prefill 50%</button><button type="button" className="btn-outline" onClick={() => setPayments({ ...payments, [project.id]: { ...payment, amount: Math.round(remaining * 0.25 * 100) / 100 } })}>Prefill 25%</button></>}</div>
            <form className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5" onSubmit={(event) => { event.preventDefault(); const submitted = { ...payment, founder: founderOptionValue(payment.founder, founderOptions) }; void run("projects", () => api.addProjectPayment(project.id, submitted), reload, (result) => { if (isAdminProject(result)) { const savedProject = result; const ledgerPayment = [...savedProject.payments].reverse().find((item) => Number(item.amount) === Number(submitted.amount) && item.date === submitted.date) ?? { id: `ASV-${Date.now()}`, ...submitted }; const totalReceived = savedProject.payments.reduce((sum, item) => sum + Number(item.amount || 0), 0); onReceipt({ project: savedProject, payment: ledgerPayment, totalReceived: totalReceived || received + Number(submitted.amount) }); } }).then((saved) => { if (saved) { setPayments((current) => { const next = { ...current }; delete next[project.id]; return next; }); onSaved(`Payment recorded for ${project.name}.`, project.id); } }); }}>
              <label className="text-xs font-bold">Amount<input className="input mt-1" required type="number" min="0.01" step="0.01" value={payment.amount || ""} onChange={(event) => setPayments({ ...payments, [project.id]: { ...payment, amount: Number(event.target.value) } })} /></label><label className="text-xs font-bold">Payment date<input className="input mt-1" required type="date" value={payment.date} onChange={(event) => setPayments({ ...payments, [project.id]: { ...payment, date: event.target.value } })} /></label>
              <label className="text-xs font-bold">Payment mode<select className="input mt-1" required value={payment.mode} onChange={(event) => setPayments({ ...payments, [project.id]: { ...payment, mode: event.target.value } })}><option>Bank transfer</option><option>Cash</option><option>UPI</option><option>Other</option></select></label><label className="text-xs font-bold">Received by<select className="input mt-1" required value={founderOptionValue(payment.founder, founderOptions)} onChange={(event) => setPayments({ ...payments, [project.id]: { ...payment, founder: event.target.value } })}><option value="">Select founder</option>{founderOptions.map((member) => <option key={member.id} value={member.email}>{member.name}</option>)}</select></label><label className="text-xs font-bold">Note (optional)<input className="input mt-1" value={payment.note} onChange={(event) => setPayments({ ...payments, [project.id]: { ...payment, note: event.target.value } })} /></label><button className="btn-primary sm:col-span-2 lg:col-span-5" type="submit">Record payment</button>
            </form>{project.payments.length > 0 ? <ul className="mt-3 divide-y divide-blue-100 text-sm">{project.payments.map((entry) => <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span>{money(entry.amount)} | {entry.date} | {entry.mode} | {entry.founder} {entry.note && `| ${entry.note}`}</span><button className="btn-outline" type="button" onClick={() => onReceipt({ project, payment: entry, totalReceived: received })}>View receipt</button></li>)}</ul> : <p className="mt-3 text-sm text-slate-600">No payment entries recorded yet.</p>}</details>
          <div className="mt-4 flex flex-wrap gap-2"><button type="button" className="btn-outline" onClick={() => cloneProject(project)}>Duplicate</button><button type="button" className="btn-outline text-red-700" onClick={() => { if (window.confirm(`Delete ${project.name}?`)) void run("projects", () => api.deleteAdminProject(project.id), reload); }}>Delete project</button></div>
        </article>;
      })}
    </section>
  );
}

function PaymentReceiptModal({ project, payment, totalReceived, close }: {
  project: AdminProject;
  payment: AdminProject["payments"][number];
  totalReceived: number;
  close: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const receiptId = payment.id.startsWith("ASV-") ? payment.id : `ASV-${payment.id}`;
  const remaining = Math.max(0, Number(project.agreed_amount || 0) - Number(totalReceived || 0));
  const summary = [
    "AsvaTech Payment Receipt",
    `Receipt ID: ${receiptId}`,
    `Project: ${project.name}`,
    `Client: ${project.client_name}`,
    `Payment date: ${payment.date}`,
    `Received by: ${payment.founder}`,
    `Payment mode: ${payment.mode}`,
    `Agreed Amount: ${money(project.agreed_amount)}`,
    `Amount Paid Now: ${money(payment.amount)}`,
    `Total Received: ${money(totalReceived)}`,
    `Remaining Balance Due: ${money(remaining)}`,
    `Note: ${payment.note || "—"}`,
  ].join("\n");
  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return <div className="payment-receipt-print-root fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-slate-950/70 p-4" role="dialog" aria-modal="true" aria-labelledby="payment-receipt-title">
    <div className="w-full max-w-2xl rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
      <div className="receipt-screen-actions mb-3 flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => void copySummary()}><Copy size={16} />{copied ? "Copied" : "Copy Receipt Summary"}</button><button type="button" className="btn-primary" onClick={() => window.print()}><Printer size={16} />Print Receipt</button><button type="button" className="icon-button" onClick={close} aria-label="Close receipt"><X size={18} /></button></div>
      <article className="receipt-print-content overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-sm">
        <header className="receipt-brand-header flex flex-wrap items-center justify-between gap-4 bg-[#0F172A] px-6 py-5 text-white sm:px-8">
          <div className="flex items-center gap-3"><img src="/asvatech-logo.png" alt="" className="h-10 w-10 rounded-lg bg-white object-contain p-1" /><div><p className="text-xl font-black tracking-tight">AsvaTech</p><p className="text-xs font-semibold text-cyan-100">Payment Receipt / Bill</p></div></div>
          <div className="text-right text-xs leading-5 text-slate-200"><p>contact@asvatech.com</p><p>WhatsApp: {WHATSAPP_ONLY}</p><a href={OFFICIAL_CHANNELS.whatsapp} className="receipt-contact-link">WhatsApp channel</a></div>
        </header>
        <div className="h-1.5 bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#0EA5A4]" />
        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[.16em] text-[#0EA5A4]">Payment received</p><h2 id="payment-receipt-title" className="mt-1 text-2xl font-black text-[#0F172A]">Thank you for your payment</h2></div><div className="text-right text-sm"><p className="font-bold text-slate-500">Receipt ID</p><p className="font-mono font-black text-[#2563EB]">{receiptId}</p><p className="mt-1 font-semibold">{payment.date}</p></div></div>
          <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2"><div><p className="receipt-field-label">Project</p><p className="font-bold">{project.name}</p></div><div><p className="receipt-field-label">Client</p><p className="font-bold">{project.client_name}</p></div><div><p className="receipt-field-label">Received by</p><p className="font-bold">{payment.founder}</p></div><div><p className="receipt-field-label">Payment mode</p><p className="font-bold">{payment.mode}</p></div>{payment.note && <div className="sm:col-span-2"><p className="receipt-field-label">Note</p><p className="font-medium">{payment.note}</p></div>}</div>
          <dl className="divide-y divide-slate-200 border-y border-slate-200"><div className="flex justify-between gap-3 py-3"><dt className="font-semibold text-slate-600">Agreed Amount</dt><dd className="font-bold">{money(project.agreed_amount)}</dd></div><div className="flex justify-between gap-3 py-3"><dt className="font-semibold text-slate-600">Amount Paid Now</dt><dd className="font-black text-[#0EA5A4]">{money(payment.amount)}</dd></div><div className="flex justify-between gap-3 py-3"><dt className="font-semibold text-slate-600">Total Received</dt><dd className="font-bold">{money(totalReceived)}</dd></div><div className="flex justify-between gap-3 py-3"><dt className="font-bold text-[#0F172A]">Remaining Balance Due (Pending)</dt><dd className="font-black text-[#2563EB]">{money(remaining)}</dd></div></dl>
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-slate-300 pt-4 text-xs text-slate-500"><span>Thank you for choosing AsvaTech.</span><span>contact@asvatech.com · WhatsApp {WHATSAPP_ONLY}</span></footer>
        </div>
      </article>
    </div>
  </div>;
}

function TeamModule({ members, run }: { members: AdminTeamMember[]; run: (key: ModuleKey, action: () => Promise<unknown>, reload?: ModuleKey[]) => Promise<boolean> }) {
  const [draft, setDraft] = useState({ name: "", email: "", role: "" });
  const [memberDrafts, setMemberDrafts] = useState<Record<string, AdminTeamMember>>({});
  const reload = ["team"] as ModuleKey[];
  return <section className="mt-6 space-y-4">
    <form className="card grid gap-3 p-5 sm:grid-cols-4" onSubmit={(event) => { event.preventDefault(); void run("team", () => api.createAdminTeamMember(draft), reload); setDraft({ name: "", email: "", role: "" }); }}>
      <h2 className="sm:col-span-4 flex items-center gap-2 font-black"><Users size={18} className="text-blue-700" /> Add team member</h2>
      <input className="input" required placeholder="Name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
      <input className="input" required type="email" placeholder="Email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} />
      <input className="input" required placeholder="Role" value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value })} />
      <button className="btn-primary" type="submit">Add member</button>
    </form>
    {members.map((member) => {
      const current = memberDrafts[member.id] ?? member;
      const updateMember = (values: Partial<AdminTeamMember>) => setMemberDrafts((state) => ({
        ...state,
        [member.id]: { ...(state[member.id] ?? member), ...values },
      }));
      return <form key={member.id} className="card grid gap-3 p-4 sm:grid-cols-[1fr_1fr_1fr_auto_auto]" onSubmit={(event) => { event.preventDefault(); void run("team", () => api.updateAdminTeamMember(member.id, { name: current.name, email: current.email, role: current.role }), reload); }}>
        <input className="input" aria-label={`${member.name} name`} required value={current.name} onChange={(event) => updateMember({ name: event.target.value })} />
        <input className="input" aria-label={`${member.name} email`} required type="email" value={current.email} onChange={(event) => updateMember({ email: event.target.value })} />
        <input className="input" aria-label={`${member.name} role`} required value={current.role} onChange={(event) => updateMember({ role: event.target.value })} />
        <button type="submit" className="btn-outline">Save</button>
        <button type="button" className="btn-outline text-red-700" onClick={() => { if (window.confirm(`Remove ${member.name}?`)) void run("team", () => api.deleteAdminTeamMember(member.id), reload); }}>Remove</button>
      </form>;
    })}
  </section>;
}

function SettingsModule({ founderName, run }: { founderName: string; run: (key: ModuleKey, action: () => Promise<unknown>, reload?: ModuleKey[]) => Promise<boolean> }) {
  const [name, setName] = useState(founderName);
  const [resetState, setResetState] = useState<"idle" | "otp_sent" | "success">("idle");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const email = localStorage.getItem("asvatech_admin_email") ?? "";
  const updatePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(null); setNotice(null);
    try {
      if (resetState === "idle") {
        const result = await api.forgotPassword({ email });
        setDevOtp(result.dev_otp ?? null); setResetState("otp_sent"); setNotice(result.message);
        return;
      }
      await api.resetPassword({ email, otp, new_password: password });
      setResetState("success"); setNotice("Password updated successfully.");
    } catch (err) { setError(messageOf(err)); }
  };
  return <section className="mt-6 grid gap-5 lg:grid-cols-2">
    <form className="card space-y-3 p-5" onSubmit={(event) => { event.preventDefault(); void run("settings", () => api.updateAdminProfile({ name }), ["overview"]); }}>
      <h2 className="font-black">Founder profile</h2><label className="block text-xs font-bold">Display name<input className="input mt-1" required value={name} onChange={(event) => setName(event.target.value)} /></label><button className="btn-primary" type="submit">Save profile</button>
    </form>
    <form className="card space-y-3 p-5" onSubmit={updatePassword}>
      <h2 className="font-black">Forgot / new password</h2><p className="text-sm text-slate-600">Send a password reset code to your verified account email: {email}</p>
      {resetState === "otp_sent" && <><label className="block text-xs font-bold">OTP<input className="input mt-1" required value={otp} onChange={(event) => setOtp(event.target.value)} /></label>{devOtp && <p className="text-xs font-bold text-amber-700">Development OTP: {devOtp}</p>}<label className="block text-xs font-bold">New password<input className="input mt-1" required type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} /></label></>}
      {notice && <p role="status" className="asva-pop-in text-sm text-emerald-700">{notice}</p>}{error && <p role="alert" className="asva-pop-in text-sm text-red-700">{error}</p>}
      {resetState !== "success" && <button className="btn-primary" type="submit">{resetState === "idle" ? "Send reset code" : "Set new password"} <Check size={16} /></button>}
      {resetState === "success" && <p className="font-bold text-emerald-700">Password changed.</p>}
    </form>
  </section>;
}
