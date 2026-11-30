import { useEffect, useState } from "react";
import { api, clearAuthToken, getAuthToken, setAuthToken } from "../lib/api";

export function useAuthActions() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(() => getAuthToken());

  const clearToken = () => {
    clearAuthToken();
    setToken(null);
  };

  const registerWithOtp = async (payload: { full_name: string; email: string; password: string; workspace?: string }) => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.register(payload);
      setDevOtp(res.dev_otp || null);
      setNotice(res.message);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const loginUser = async (payload: { email: string; password: string }) => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.login(payload);
      if (res.access_token) {
        setAuthToken(res.access_token);
        setToken(res.access_token);
        return { ok: true as const, needsOtp: false as const };
      }
      if (res.requires_otp) {
        setDevOtp(res.dev_otp || null);
        setNotice(res.message || "Enter 6-digit OTP to verify account.");
        return { ok: true as const, needsOtp: true as const };
      }
      setError("Unexpected login response");
      return { ok: false as const, needsOtp: false as const };
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      return { ok: false as const, needsOtp: false as const };
    } finally {
      setLoading(false);
    }
  };

  const requestResetOtp = async (email: string) => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.forgotPassword({ email });
      setDevOtp(res.dev_otp || null);
      setNotice(res.message);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reset OTP");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const confirmOtp = async (email: string, otp: string, purpose = "register") => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.verifyOtp({ email, otp, purpose });
      if (res.access_token) {
        setAuthToken(res.access_token);
        setToken(res.access_token);
      }
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired OTP");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    notice,
    devOtp,
    token,
    clearToken,
    registerWithOtp,
    loginUser,
    requestResetOtp,
    confirmOtp,
  };
}

export function useWorkspaceLive() {
  const [data, setData] = useState<{
    user: string;
    workspace: string;
    whatsapp_only: string;
    stats: { active_projects: number; avg_progress_pct: number; founders_count: number };
    projects: Array<{ id: number; name: string; owner: string; progress: number; status: string }>;
    activity: string[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  const refresh = () => {
    setLoading(true);
    setError(null);
    setRefreshVersion((version) => version + 1);
  };

  useEffect(() => {
    let active = true;
    api.workspaceOverview()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load founder workspace data.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshVersion]);

  return { data, error, loading, refresh };
}