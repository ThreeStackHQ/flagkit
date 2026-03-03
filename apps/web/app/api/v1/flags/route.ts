import { NextRequest, NextResponse } from "next/server";
import { authenticateApiKey } from "../../../../lib/apiAuth";
import { db } from "../../../../lib/db";
import { featureFlags } from "@flagkit/db";
import { eq, and } from "drizzle-orm";

const FLAG_KEY_REGEX = /^[a-z0-9-]+$/;
const PLAN_FLAG_LIMITS = { free: 5, indie: 100, pro: Infinity };

// POST /api/v1/flags — create flag
export async function POST(req: NextRequest) {
  const auth = await authenticateApiKey(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { key, name, description, type = "boolean" } = body;

  if (!key || !FLAG_KEY_REGEX.test(key)) {
    return NextResponse.json({ error: "Flag key must match [a-z0-9-]+" }, { status: 400 });
  }
  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });

  // Check plan limits
  const existing = await (db as any).query.featureFlags.findMany({
    where: eq(featureFlags.workspaceId, auth.workspace.id),
  });
  const limit = PLAN_FLAG_LIMITS[auth.workspace.plan as keyof typeof PLAN_FLAG_LIMITS] ?? 5;
  if (existing.length >= limit) {
    return NextResponse.json({ error: `Plan limit: ${limit} flags` }, { status: 402 });
  }

  // Check unique key per workspace
  const dup = await (db as any).query.featureFlags.findFirst({
    where: and(eq(featureFlags.workspaceId, auth.workspace.id), eq(featureFlags.key, key)),
  });
  if (dup) return NextResponse.json({ error: "Flag key already exists" }, { status: 409 });

  const flag = await (db as any).insert(featureFlags).values({
    workspaceId: auth.workspace.id, key, name, description, type,
  }).returning();

  return NextResponse.json(flag[0], { status: 201 });
}

// GET /api/v1/flags — list flags
export async function GET(req: NextRequest) {
  const auth = await authenticateApiKey(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const flags = await (db as any).query.featureFlags.findMany({
    where: eq(featureFlags.workspaceId, auth.workspace.id),
  });
  return NextResponse.json(flags);
}
