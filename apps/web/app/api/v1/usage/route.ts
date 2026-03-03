import { NextRequest, NextResponse } from "next/server";
import { authenticateApiKey } from "../../../../lib/apiAuth";
import { db } from "../../../../lib/db";
import { featureFlags } from "@flagkit/db";
import { eq } from "drizzle-orm";
import { PLAN_LIMITS } from "../../../../lib/tier";

export async function GET(req: NextRequest) {
  const apiAuth = await authenticateApiKey(req);
  if (!apiAuth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const flags = await (db as any).query.featureFlags.findMany({
    where: eq(featureFlags.workspaceId, apiAuth.workspace.id),
  });

  const limits = PLAN_LIMITS[apiAuth.workspace.plan as keyof typeof PLAN_LIMITS];
  return NextResponse.json({
    flagsUsed: flags.length,
    flagsLimit: limits.flags === Infinity ? null : limits.flags,
    evalsThisMonth: apiAuth.workspace.evalCallsThisMonth,
    evalsLimit: limits.evalsPerMonth === Infinity ? null : limits.evalsPerMonth,
  });
}
