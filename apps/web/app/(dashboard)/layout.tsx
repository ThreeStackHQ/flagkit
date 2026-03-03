import { auth } from "../../lib/auth";
import { redirect } from "next/navigation";
import { db } from "../../lib/db";
import { workspaces } from "@flagkit/db";
import { eq } from "drizzle-orm";
import DashboardShell from "../../components/DashboardShell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const workspace = await (db as any).query.workspaces.findFirst({
    where: eq(workspaces.ownerId, session.user.id),
  });

  if (!workspace) redirect("/login");

  return (
    <DashboardShell
      workspaceName={workspace.name}
      plan={workspace.plan}
      userEmail={session.user.email ?? ""}
    >
      {children}
    </DashboardShell>
  );
}
