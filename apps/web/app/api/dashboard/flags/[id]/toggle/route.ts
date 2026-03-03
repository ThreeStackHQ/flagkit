import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../lib/auth";
import { db } from "../../../../../../lib/db";
import { workspaces, featureFlags, flagAuditLogs } from "@flagkit/db";
import { eq, and } from "drizzle-orm";

export async function PATCH(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspace = await (db as any).query.workspaces.findFirst({
    where: eq(workspaces.ownerId, session.user.id),
  });
  if (!workspace) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });

  const flag = await (db as any).query.featureFlags.findFirst({
    where: and(eq(featureFlags.workspaceId, workspace.id), eq(featureFlags.id, params.id)),
  });
  if (!flag) return NextResponse.json({ error: "Flag not found" }, { status: 404 });

  const newEnabled = !flag.enabled;

  const updated = await (db as any)
    .update(featureFlags)
    .set({ enabled: newEnabled, updatedAt: new Date() })
    .where(and(eq(featureFlags.workspaceId, workspace.id), eq(featureFlags.id, params.id)))
    .returning();

  await (db as any).insert(flagAuditLogs).values({
    flagId: flag.id,
    actorId: session.user.id,
    action: newEnabled ? "enabled" : "disabled",
    before: { enabled: flag.enabled },
    after: { enabled: newEnabled },
  });

  return NextResponse.json(updated[0]);
}
