"use client";

import { useState, useEffect, useCallback } from "react";
import { BarChart2, Clock, FileText } from "lucide-react";

interface FlagStat {
  flagId: string;
  flagKey: string;
  flagName: string;
  totalEvals: number;
  truePercent: number;
  falsePercent: number;
}

interface AnalyticsData {
  evalCallsThisMonth: number;
  flagStats: FlagStat[];
}

interface AuditLog {
  id: string;
  flagId: string;
  flagName: string;
  flagKey: string;
  actorId: string;
  action: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  createdAt: string;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ActionBadge({ action }: { action: string }) {
  const colors: Record<string, string> = {
    enabled: "bg-green-900/30 text-green-400",
    disabled: "bg-red-900/30 text-red-400",
    created: "bg-blue-900/30 text-blue-400",
    updated: "bg-orange-900/30 text-orange-400",
    rollout_changed: "bg-purple-900/30 text-purple-400",
    rule_added: "bg-cyan-900/30 text-cyan-400",
    deleted: "bg-red-900/40 text-red-300",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${colors[action] ?? "bg-slate-700 text-slate-300"}`}
    >
      {action.replace("_", " ")}
    </span>
  );
}

function JsonDiff({
  before,
  after,
}: {
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
}) {
  if (!before && !after) return <span className="text-slate-600">-</span>;

  const changes: string[] = [];
  const afterObj = after ?? {};
  const beforeObj = before ?? {};

  for (const key of Object.keys(afterObj)) {
    const bVal = beforeObj[key];
    const aVal = afterObj[key];
    if (JSON.stringify(bVal) !== JSON.stringify(aVal)) {
      changes.push(`${key}: ${JSON.stringify(bVal)} → ${JSON.stringify(aVal)}`);
    }
  }

  if (changes.length === 0) return <span className="text-slate-600">no changes</span>;

  return (
    <div className="space-y-0.5">
      {changes.map((c, i) => (
        <p key={i} className="text-xs text-[#94a3b8] font-mono truncate max-w-[300px]">
          {c}
        </p>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const [tab, setTab] = useState<"analytics" | "audit">("analytics");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    if (tab === "analytics") {
      const res = await fetch("/api/dashboard/analytics");
      if (res.ok) {
        const data = (await res.json()) as AnalyticsData;
        setAnalytics(data);
      }
    } else {
      const res = await fetch("/api/dashboard/audit");
      if (res.ok) {
        const data = (await res.json()) as AuditLog[];
        setAuditLogs(data);
      }
    }
    setLoading(false);
  }, [tab]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const maxEvals =
    analytics?.flagStats.reduce((max, s) => Math.max(max, s.totalEvals), 0) ?? 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#f8fafc]">Analytics</h1>
        <p className="mt-1 text-sm text-[#94a3b8]">Flag evaluations and audit trail</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-[#1e293b] p-1 w-fit border border-[#334155]">
        <button
          onClick={() => setTab("analytics")}
          className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            tab === "analytics" ? "bg-orange-500 text-white" : "text-[#94a3b8] hover:text-white"
          }`}
        >
          <BarChart2 className="h-4 w-4" />
          Analytics
        </button>
        <button
          onClick={() => setTab("audit")}
          className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            tab === "audit" ? "bg-orange-500 text-white" : "text-[#94a3b8] hover:text-white"
          }`}
        >
          <FileText className="h-4 w-4" />
          Audit Log
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-[#94a3b8]">Loading...</div>
      ) : tab === "analytics" ? (
        <div className="space-y-6">
          {/* Evals this month card */}
          <div className="rounded-lg bg-[#1e293b] border border-[#334155] p-5 w-fit">
            <div className="flex items-center gap-2 text-sm text-[#94a3b8] mb-1">
              <BarChart2 className="h-4 w-4" />
              Total Evaluations This Month
            </div>
            <p className="text-3xl font-bold text-[#f8fafc]">
              {(analytics?.evalCallsThisMonth ?? 0).toLocaleString()}
            </p>
          </div>

          {/* Flag evaluation breakdown */}
          {analytics && analytics.flagStats.length > 0 ? (
            <div className="rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#334155]">
                <h2 className="text-sm font-semibold text-[#f8fafc]">
                  Flag Evaluation Breakdown
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#334155]">
                      <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                        Flag Name
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                        Total Evals
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                        Distribution
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                        True %
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                        False %
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#334155]">
                    {analytics.flagStats.map((stat) => (
                      <tr key={stat.flagId} className="hover:bg-[#334155]/30">
                        <td className="px-5 py-3">
                          <div>
                            <p className="text-slate-200">{stat.flagName}</p>
                            <p className="text-xs text-[#94a3b8] font-mono">{stat.flagKey}</p>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-slate-200 font-medium">
                          {stat.totalEvals.toLocaleString()}
                        </td>
                        <td className="px-5 py-3">
                          <div className="h-2 w-32 rounded-full bg-slate-700 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-orange-500 transition-all"
                              style={{
                                width: `${maxEvals > 0 ? (stat.totalEvals / maxEvals) * 100 : 0}%`,
                              }}
                            />
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span className="text-green-400 text-xs font-medium">
                            {stat.truePercent}%
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <span className="text-red-400 text-xs font-medium">
                            {stat.falsePercent}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-[#1e293b] border border-[#334155] flex flex-col items-center justify-center py-16 text-center">
              <BarChart2 className="h-8 w-8 text-[#334155] mb-3" />
              <p className="text-sm text-[#94a3b8]">No evaluation data yet</p>
              <p className="text-xs text-slate-600 mt-1">
                Evaluations will appear here once your flags are being used
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Audit Log Tab */
        <div className="rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
          {auditLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Clock className="h-8 w-8 text-[#334155] mb-3" />
              <p className="text-sm text-[#94a3b8]">No audit logs yet</p>
              <p className="text-xs text-slate-600 mt-1">
                Changes to your flags will appear here
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#334155]">
                    <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                      Flag
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                      Action
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                      Changes
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                      Timestamp
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#334155]">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#334155]/30">
                      <td className="px-5 py-3">
                        <div>
                          <p className="text-slate-200">{log.flagName}</p>
                          <p className="text-xs text-[#94a3b8] font-mono">{log.flagKey}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <ActionBadge action={log.action} />
                      </td>
                      <td className="px-5 py-3">
                        <JsonDiff
                          before={log.before as Record<string, unknown> | null}
                          after={log.after as Record<string, unknown> | null}
                        />
                      </td>
                      <td className="px-5 py-3 text-xs text-[#94a3b8]">
                        {formatDate(log.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
