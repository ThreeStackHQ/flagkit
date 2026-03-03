import { NextRequest, NextResponse } from "next/server";
import { authenticateApiKey } from "../../../../../lib/apiAuth";
import { db } from "../../../../../lib/db";
import { featureFlags, flagAuditLogs } from "@flagkit/db";
import { eq, and } from "drizzle-orm";
import { broadcastFlagUpdate } from "../../../../../lib/sse";

async function getFlag(workspaceId: string, key: string) {
  return (db as any).query.featureFlags.findFirst({
    where: and(eq(featureFlags.workspaceId, workspaceId), eq(featureFlags.key, key)),
  });
}

export async function GET(req: NextRequest, { params }: { params: { key: string } }) {
  const apiAuth = await authenticateApiKey(req);
  if (!apiAuth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const flag = await getFlag(apiAuth.workspace.id, params.key);
  if (!flag) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(flag);
}

export async function PATCH(req: NextRequest, { params }: { params: { key: string } }) {
  const apiAuth = await authenticateApiKey(req);
  if (!apiAuth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const flag = await getFlag(apiAuth.workspace.id, params.key);
  if (!flag) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const { enabled, rolloutPercentage, targeting_rules, variants, name, description } = body;

  // Validate targeting rule operators
  const validOperators = ["eq", "neq", "in", "gt", "lt"];
  if (targeting_rules) {
    for (const rule of targeting_rules) {
      if (!validOperators.includes(rule.operator)) {
        return NextResponse.json({ error: `Invalid operator: ${rule.operator}` }, { status: 400 });
      }
    }
  }

  const before = { ...flag };
  const updates: Record<string, any> = {
    updatedAt: new Date(),
  };
  if (enabled !== undefined) updates.enabled = enabled;
  if (rolloutPercentage !== undefined) updates.rolloutPercentage = rolloutPercentage;
  if (targeting_rules !== undefined) updates.targetingRules = targeting_rules;
  if (variants !== undefined) updates.variants = variants;
  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;

  const [updated] = await (db as any).update(featureFlags).set(updates)
    .where(and(eq(featureFlags.workspaceId, apiAuth.workspace.id), eq(featureFlags.key, params.key)))
    .returning();

  // Log to audit
  await (db as any).insert(flagAuditLogs).values({
    flagId: flag.id,
    actorId: apiAuth.workspace.ownerId,
    action: "flag_updated",
    before,
    after: updated,
  });

  // Broadcast SSE to all connected clients for this workspace
  broadcastFlagUpdate(apiAuth.workspace.id, updated);

  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, { params }: { params: { key: string } }) {
  const apiAuth = await authenticateApiKey(req);
  if (!apiAuth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const flag = await getFlag(apiAuth.workspace.id, params.key);
  if (!flag) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await (db as any).delete(featureFlags).where(eq(featureFlags.id, flag.id));
  return NextResponse.json({ deleted: true });
}
