import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../lib/auth";
import { db } from "../../../../../../lib/db";
import { workspaces, featureFlags, flagAuditLogs } from "@flagkit/db";
import { eq, and } from "drizzle-orm";

async function getWorkspaceAndFlag(userId: string, flagKey: string) {
  const workspace = await (db as any).query.workspaces.findFirst({
    where: eq(workspaces.ownerId, userId),
  });
  if (!workspace) return { workspace: null, flag: null };

  const flag = await (db as any).query.featureFlags.findFirst({
    where: and(eq(featureFlags.workspaceId, workspace.id), eq(featureFlags.key, flagKey)),
  });
  return { workspace, flag };
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { key: string } }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { flag } = await getWorkspaceAndFlag(session.user.id, params.key);
  if (!flag) return NextResponse.json({ error: "Flag not found" }, { status: 404 });

  const auditLogs = await (db as any).query.flagAuditLogs.findMany({
    where: eq(flagAuditLogs.flagId, flag.id),
    orderBy: (a: any, { desc }: any) => [desc(a.createdAt)],
    limit: 50,
  });

  return NextResponse.json({ ...flag, auditLogs });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { key: string } }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { workspace, flag } = await getWorkspaceAndFlag(session.user.id, params.key);
  if (!workspace || !flag) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json() as {
    name?: string;
    description?: string;
    enabled?: boolean;
    rolloutPercentage?: number;
    targetingRules?: unknown[];
    variants?: unknown[];
  };

  const before = {
    enabled: flag.enabled,
    rolloutPercentage: flag.rolloutPercentage,
    targetingRules: flag.targetingRules,
    variants: flag.variants,
  };

  const updated = await (db as any)
    .update(featureFlags)
    .set({ ...body, updatedAt: new Date() })
    .where(and(eq(featureFlags.workspaceId, workspace.id), eq(featureFlags.key, params.key)))
    .returning();

  let action = "updated";
  if (body.enabled !== undefined && body.enabled !== flag.enabled) {
    action = body.enabled ? "enabled" : "disabled";
  } else if (body.rolloutPercentage !== undefined) {
    action = "rollout_changed";
  } else if (body.targetingRules !== undefined) {
    action = "rule_added";
  }

  await (db as any).insert(flagAuditLogs).values({
    flagId: flag.id,
    actorId: session.user.id,
    action,
    before,
    after: body,
  });

  return NextResponse.json(updated[0]);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { key: string } }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { workspace, flag } = await getWorkspaceAndFlag(session.user.id, params.key);
  if (!workspace || !flag) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await (db as any)
    .delete(featureFlags)
    .where(and(eq(featureFlags.workspaceId, workspace.id), eq(featureFlags.key, params.key)));

  return NextResponse.json({ success: true });
}
