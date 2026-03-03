import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { workspaces, featureFlags } from "@flagkit/db";
import { eq, and } from "drizzle-orm";

const FLAG_KEY_REGEX = /^[a-z0-9-]+$/;
const PLAN_LIMITS: Record<string, number> = { free: 5, indie: 100, pro: Infinity };

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspace = await (db as any).query.workspaces.findFirst({
    where: eq(workspaces.ownerId, session.user.id),
  });
  if (!workspace) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });

  const flags = await (db as any).query.featureFlags.findMany({
    where: eq(featureFlags.workspaceId, workspace.id),
    orderBy: (f: any, { desc }: any) => [desc(f.createdAt)],
  });

  return NextResponse.json(flags);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspace = await (db as any).query.workspaces.findFirst({
    where: eq(workspaces.ownerId, session.user.id),
  });
  if (!workspace) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });

  const body = await req.json() as {
    key: string;
    name: string;
    description?: string;
    type?: string;
    rolloutPercentage?: number;
  };
  const { key, name, description, type = "boolean", rolloutPercentage = 0 } = body;

  if (!key || !FLAG_KEY_REGEX.test(key)) {
    return NextResponse.json({ error: "Flag key must match [a-z0-9-]+" }, { status: 400 });
  }
  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });

  // Plan limit check
  const existing = await (db as any).query.featureFlags.findMany({
    where: eq(featureFlags.workspaceId, workspace.id),
  });
  const limit = PLAN_LIMITS[workspace.plan] ?? 5;
  if (existing.length >= limit) {
    return NextResponse.json({ error: `Plan limit: ${limit} flags` }, { status: 402 });
  }

  // Duplicate key check
  const dup = await (db as any).query.featureFlags.findFirst({
    where: and(eq(featureFlags.workspaceId, workspace.id), eq(featureFlags.key, key)),
  });
  if (dup) return NextResponse.json({ error: "Flag key already exists" }, { status: 409 });

  const result = await (db as any)
    .insert(featureFlags)
    .values({ workspaceId: workspace.id, key, name, description, type, rolloutPercentage })
    .returning();

  return NextResponse.json(result[0], { status: 201 });
}
