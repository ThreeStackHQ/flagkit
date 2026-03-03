import { auth } from "../../lib/auth";
import { redirect } from "next/navigation";
import { db } from "../../lib/db";
import { workspaces, featureFlags } from "@flagkit/db";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";
import { Flag, Activity, BarChart2, Zap, Plus, ArrowUpRight } from "lucide-react";
import { PLAN_LIMITS } from "../../lib/tier";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const workspace = await (db as any).query.workspaces.findFirst({
    where: eq(workspaces.ownerId, session.user.id),
  });
  if (!workspace) redirect("/login");

  const flags = await (db as any).query.featureFlags.findMany({
    where: eq(featureFlags.workspaceId, workspace.id),
    orderBy: (f: { createdAt: unknown }, { desc: d }: { desc: (col: unknown) => unknown }) => [d(f.createdAt)],
  });

  const totalFlags = flags.length;
  const activeFlags = flags.filter((f: { enabled: boolean }) => f.enabled).length;
  const recentFlags = flags.slice(0, 5);
  const planLimit = PLAN_LIMITS[workspace.plan as keyof typeof PLAN_LIMITS];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#f8fafc]">Overview</h1>
          <p className="mt-1 text-sm text-[#94a3b8]">
            Welcome back to your workspace
          </p>
        </div>
        <Link
          href="/flags"
          className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-400 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Flag
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg bg-[#1e293b] border border-[#334155] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#94a3b8]">Total Flags</span>
            <Flag className="h-4 w-4 text-[#94a3b8]" />
          </div>
          <p className="mt-2 text-3xl font-bold text-[#f8fafc]">{totalFlags}</p>
          <p className="mt-1 text-xs text-[#94a3b8]">
            {planLimit.flags === Infinity ? "Unlimited" : `${totalFlags} / ${planLimit.flags} limit`}
          </p>
        </div>

        <div className="rounded-lg bg-[#1e293b] border border-[#334155] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#94a3b8]">Active Flags</span>
            <Activity className="h-4 w-4 text-orange-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-[#f8fafc]">{activeFlags}</p>
          <p className="mt-1 text-xs text-[#94a3b8]">
            {totalFlags > 0 ? `${Math.round((activeFlags / totalFlags) * 100)}% enabled` : "No flags yet"}
          </p>
        </div>

        <div className="rounded-lg bg-[#1e293b] border border-[#334155] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#94a3b8]">Evaluations</span>
            <BarChart2 className="h-4 w-4 text-[#94a3b8]" />
          </div>
          <p className="mt-2 text-3xl font-bold text-[#f8fafc]">
            {workspace.evalCallsThisMonth.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#94a3b8]">
            This month
          </p>
        </div>

        <div className="rounded-lg bg-[#1e293b] border border-[#334155] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#94a3b8]">Plan</span>
            <Zap className="h-4 w-4 text-orange-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-[#f8fafc] capitalize">{workspace.plan}</p>
          {workspace.plan === "free" && (
            <Link
              href="/billing"
              className="mt-1 inline-flex items-center gap-1 text-xs text-orange-400 hover:text-orange-300"
            >
              Upgrade
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          )}
          {workspace.plan !== "free" && (
            <p className="mt-1 text-xs text-[#94a3b8]">
              {planLimit.evalsPerMonth === Infinity ? "Unlimited evals" : `${planLimit.evalsPerMonth.toLocaleString()} evals/mo`}
            </p>
          )}
        </div>
      </div>

      {/* Recent Flags */}
      <div className="rounded-lg bg-[#1e293b] border border-[#334155]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#334155]">
          <h2 className="text-sm font-semibold text-[#f8fafc]">Recent Flags</h2>
          <Link href="/flags" className="text-xs text-orange-400 hover:text-orange-300">
            View all
          </Link>
        </div>
        {recentFlags.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Flag className="h-8 w-8 text-[#334155] mb-3" />
            <p className="text-sm text-[#94a3b8] mb-3">No flags yet</p>
            <Link
              href="/flags"
              className="inline-flex items-center rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-orange-400"
            >
              Create your first flag
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#334155]">
            {recentFlags.map((flag: { id: string; key: string; name: string; type: string; enabled: boolean }) => (
              <Link
                key={flag.id}
                href={`/flags`}
                className="flex items-center justify-between px-5 py-3 hover:bg-[#334155]/30 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`h-2 w-2 rounded-full flex-shrink-0 ${flag.enabled ? "bg-orange-400" : "bg-slate-600"}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#f8fafc] truncate">{flag.name}</p>
                    <p className="text-xs text-[#94a3b8] font-mono">{flag.key}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      flag.type === "boolean"
                        ? "bg-orange-900/30 text-orange-300"
                        : "bg-purple-900/30 text-purple-300"
                    }`}
                  >
                    {flag.type === "boolean" ? "Boolean" : "Variant"}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      flag.enabled
                        ? "bg-green-900/30 text-green-400"
                        : "bg-slate-700 text-slate-400"
                    }`}
                  >
                    {flag.enabled ? "Active" : "Off"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
