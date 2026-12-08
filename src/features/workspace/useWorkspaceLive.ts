import { useEffect, useState } from "react";
import { api } from "../../services/api";
import enUS from "../../locales";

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
          setError(err instanceof Error ? err.message : enUS.apiErrors.workspaceUnavailable);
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
