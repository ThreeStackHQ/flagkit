import { NextResponse } from "next/server";
import { auth } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { workspaces, featureFlags, flagAuditLogs } from "@flagkit/db";
import { eq, sql, desc } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspace = await (db as any).query.workspaces.findFirst({
    where: eq(workspaces.ownerId, session.user.id),
  });
  if (!workspace) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });

  const flags = await (db as any).query.featureFlags.findMany({
    where: eq(featureFlags.workspaceId, workspace.id),
  });

  const flagIds: string[] = flags.map((f: { id: string }) => f.id);

  if (flagIds.length === 0) {
    return NextResponse.json([]);
  }

  const logs = await (db as any)
    .select({
      id: flagAuditLogs.id,
      flagId: flagAuditLogs.flagId,
      actorId: flagAuditLogs.actorId,
      action: flagAuditLogs.action,
      before: flagAuditLogs.before,
      after: flagAuditLogs.after,
      createdAt: flagAuditLogs.createdAt,
      flagName: featureFlags.name,
      flagKey: featureFlags.key,
    })
    .from(flagAuditLogs)
    .innerJoin(featureFlags, eq(flagAuditLogs.flagId, featureFlags.id))
    .where(sql`${flagAuditLogs.flagId} in (${sql.join(flagIds.map((id: string) => sql`${id}`), sql`, `)})`)
    .orderBy(desc(flagAuditLogs.createdAt))
    .limit(100);

  return NextResponse.json(logs);
}
