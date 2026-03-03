import { NextRequest, NextResponse } from "next/server";
import { authenticateApiKey } from "../../../../../lib/apiAuth";
import { db } from "../../../../../lib/db";
import { featureFlags, flagEvaluations } from "@flagkit/db";
import { eq, and } from "drizzle-orm";
import { evaluateFlag } from "../../../../../lib/evaluate";

export async function GET(req: NextRequest, { params }: { params: { key: string } }) {
  const apiAuth = await authenticateApiKey(req);
  if (!apiAuth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId") ?? "anonymous";
  const attrsStr = searchParams.get("attrs");
  let attrs: Record<string, any> = {};
  if (attrsStr) {
    try { attrs = JSON.parse(attrsStr); } catch { }
  }

  const flag = await (db as any).query.featureFlags.findFirst({
    where: and(eq(featureFlags.workspaceId, apiAuth.workspace.id), eq(featureFlags.key, params.key)),
  });
  if (!flag) return NextResponse.json({ error: "Flag not found" }, { status: 404 });

  const result = evaluateFlag(
    {
      enabled: flag.enabled,
      rolloutPercentage: flag.rolloutPercentage,
      targetingRules: (flag.targetingRules as any[]) ?? [],
      variants: (flag.variants as any[]) ?? [],
      type: flag.type,
    },
    userId,
    attrs
  );

  // Fire-and-forget log
  (db as any).insert(flagEvaluations).values({
    flagId: flag.id,
    userId,
    result: result.enabled,
    variant: result.variant ?? undefined,
    attrs,
  }).then(() => {}).catch(() => {});

  return NextResponse.json(result);
}
