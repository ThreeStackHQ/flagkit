import { auth } from "../../../lib/auth";
import { redirect } from "next/navigation";
import { db } from "../../../lib/db";
import { workspaces } from "@flagkit/db";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const workspace = await (db as any).query.workspaces.findFirst({
    where: eq(workspaces.ownerId, session.user.id),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="mt-1 text-sm text-slate-400">Manage your workspace settings</p>
      </div>
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-6">
        <h2 className="text-sm font-semibold text-white mb-4">Workspace</h2>
        <div className="space-y-3">
          <div>
            <p className="text-xs text-slate-400 mb-1">Workspace Name</p>
            <p className="text-sm text-slate-200">{workspace?.name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Workspace Slug</p>
            <code className="text-sm text-indigo-400 font-mono">{workspace?.slug}</code>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Plan</p>
            <p className="text-sm text-slate-200 capitalize">{workspace?.plan}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
