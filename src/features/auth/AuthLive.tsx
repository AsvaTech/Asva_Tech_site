import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, ShieldCheck, X } from "lucide-react";
import { api, ApiError, setAuthToken } from "../../services/api";

export function useBackendAuth(onAuthenticated: (email: string) => void) {
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState("");
  const [otpPurpose, setOtpPurpose] = useState<"register" | "reset_password">("register");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);
  const connectingTimer = useRef<number | null>(null);

  const handleAuthSubmit = async (
    e: FormEvent,
    mode: "login" | "register" | "forgot",
    password: string,
    workspace: string
  ) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    setLoading(true);
    setConnecting(false);
    connectingTimer.current = window.setTimeout(() => setConnecting(true), 700);
    const form = e.currentTarget as HTMLFormElement;
    const inputs = Array.from(form.querySelectorAll("input"));
    const emailInput = inputs.find((i) => i.type === "email") as HTMLInputElement | undefined;
    const fullNameInput = mode === "register" ? (inputs[0] as HTMLInputElement | undefined) : undefined;
    const email = (emailInput?.value || "").trim().toLowerCase();
    const full_name = (fullNameInput?.value || "AsvaTech User").trim();

    try {
      if (mode === "register") {
        const res = await api.register({
          full_name,
          email,
          password,
          workspace: workspace.trim() || undefined,
        });
        setPendingEmail(email);
        setOtpPurpose("register");
        setDevOtp(res.dev_otp || null);
        setAuthNotice(res.message);
        setOtpOpen(true);
      } else if (mode === "forgot") {
        const res = await api.forgotPassword({ email });
        setPendingEmail(email);
        setOtpPurpose("reset_password");
        setDevOtp(res.dev_otp || null);
        setAuthNotice(res.message);
        setOtpOpen(true);
      } else {
        const res = await api.login({ email, password });
        if (res.access_token) {
          setAuthToken(res.access_token);
          const authenticatedEmail =
            typeof res.user?.email === "string" ? res.user.email : email;
          onAuthenticated(authenticatedEmail);
        } else if (res.requires_otp) {
          setPendingEmail(email);
          setOtpPurpose("register");
          setDevOtp(res.dev_otp || null);
          setAuthNotice(res.message || "Enter 6-digit OTP to continue.");
          setOtpOpen(true);
        } else {
          setAuthError("Unable to complete login");
        }
      }
    } catch (err) {
      setAuthError(
        err instanceof ApiError && (err.status === 0 || err.status >= 500)
          ? "The service is waking up or temporarily unavailable. We retried automatically—please try again in a moment."
          : err instanceof Error
            ? err.message
            : "Authentication failed",
      );
    } finally {
      if (connectingTimer.current !== null) window.clearTimeout(connectingTimer.current);
      connectingTimer.current = null;
      setConnecting(false);
      setLoading(false);
    }
  };

  return {
    loading,
    connecting,
    authError,
    authNotice,
    pendingEmail,
    otpPurpose,
    devOtp,
    otpOpen,
    setOtpOpen,
    handleAuthSubmit,
  };
}

export function LiveOtpModal({
  email,
  purpose,
  initialOtp,
  close,
  verified,
}: {
  email: string;
  purpose: "register" | "reset_password";
  initialOtp: string | null;
  close: () => void;
  verified: (email: string) => void;
}) {
  const [digits, setDigits] = useState<string[]>(() =>
    initialOtp && /^\d{6}$/.test(initialOtp) ? initialOtp.split("") : ["", "", "", "", "", ""]
  );
  const [verifying, setVerifying] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const completionTimer = useRef<number | null>(null);
  const closeRef = useRef(close);

  useEffect(() => {
    closeRef.current = close;
  }, [close]);

  useEffect(() => {
    if (initialOtp && /^\d{6}$/.test(initialOtp)) {
      setDigits(initialOtp.split(""));
    }
  }, [initialOtp]);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    refs.current[0]?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleDialogKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const controls = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), a[href]',
      ));
      if (!controls.length) {
        event.preventDefault();
        return;
      }
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleDialogKey);
    return () => {
      window.removeEventListener("keydown", handleDialogKey);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
      if (completionTimer.current !== null) window.clearTimeout(completionTimer.current);
    };
  }, []);

  const change = (i: number, v: string) => {
    const d = v.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = d;
    setDigits(next);
    if (d && i < 5) refs.current[i + 1]?.focus();
  };

  const key = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const confirm = async () => {
    setErr(null);
    setVerifying(true);
    try {
      const code = digits.join("");
      const res = await api.verifyOtp({ email, otp: code, purpose });
      if (res.access_token) {
        setAuthToken(res.access_token);
      }
      const authenticatedEmail =
        typeof res.user?.email === "string" ? res.user.email : email;
      setCompleted(true);
      completionTimer.current = window.setTimeout(() => verified(authenticatedEmail), 280);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "OTP verification failed");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="asva-modal-backdrop fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-5">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="otp-title" className="auth-modal asva-modal-pop w-full max-w-md rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-pink-50 p-7 text-slate-900 shadow-2xl">
        <button onClick={close} className="icon-button ml-auto grid place-items-center rounded-full text-slate-500 hover:bg-blue-50" aria-label="Close">
          <X />
        </button>
        <div className={`asva-success-badge mx-auto grid h-12 w-12 place-items-center rounded-full ${completed ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}>
          {completed ? <Check /> : <ShieldCheck />}
        </div>
        <h2 id="otp-title" className="mt-5 text-center text-2xl font-black">{completed ? "Verification complete" : "Verify your email"}</h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Enter the 6-digit code {email ? `for ${email}` : "sent to your work email"}.
        </p>
        {initialOtp && (
          <p className="mt-2 text-center text-xs font-bold text-blue-700">
            Dev OTP: {initialOtp}
          </p>
        )}
        {!completed && <div className="mt-6 flex justify-center gap-2">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={d}
              onChange={(e) => change(i, e.target.value)}
              onKeyDown={(e) => key(i, e)}
              inputMode="numeric"
              maxLength={1}
              aria-label={`Verification digit ${i + 1}`}
              className="h-12 w-11 rounded-lg border-2 border-slate-200 text-center text-xl font-black outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
          ))}
        </div>}
        {err && <p role="alert" className="asva-pop-in mt-3 text-center text-xs font-bold text-red-600">{err}</p>}
        {!completed && <button
          onClick={confirm}
          disabled={digits.some((d) => !d) || verifying}
          aria-busy={verifying}
          className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-50"
        >
          {verifying ? "Verifying..." : <>Verify email <ArrowRight className="action-arrow" size={16} /></>}
        </button>}
        <p aria-live="polite" className="mt-4 text-center text-xs text-slate-500">
          Having trouble receiving the code?{" "}
          <a className="font-bold text-blue-700 hover:underline" href="mailto:asvatech4@gmail.com">
            Contact AsvaTech
          </a>
        </p>
      </div>
    </div>
  );
}
