import { useState } from "react";
import { api, clearAuthToken, getAuthToken, setAuthToken } from "../../services/api";

const normalizeEmail = (email: string) => email.trim().toLowerCase();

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
      const res = await api.register({ ...payload, email: normalizeEmail(payload.email) });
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
      const res = await api.login({ ...payload, email: normalizeEmail(payload.email) });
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
      const res = await api.forgotPassword({ email: normalizeEmail(email) });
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
      const res = await api.verifyOtp({ email: normalizeEmail(email), otp, purpose });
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
