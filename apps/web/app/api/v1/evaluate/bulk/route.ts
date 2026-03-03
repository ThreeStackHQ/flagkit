import { NextRequest, NextResponse } from "next/server";
import { authenticateApiKey } from "../../../../../lib/apiAuth";
import { db } from "../../../../../lib/db";
import { featureFlags } from "@flagkit/db";
import { eq } from "drizzle-orm";
import { evaluateFlag } from "../../../../../lib/evaluate";

export async function POST(req: NextRequest) {
  const apiAuth = await authenticateApiKey(req);
  if (!apiAuth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json() as Array<{ key: string; userId: string; attrs?: Record<string, any> }>;
  if (!Array.isArray(body)) return NextResponse.json({ error: "Expected array" }, { status: 400 });

  const flags = await (db as any).query.featureFlags.findMany({
    where: eq(featureFlags.workspaceId, apiAuth.workspace.id),
  });
  const flagMap = new Map(flags.map((f: any) => [f.key, f]));

  const results = body.map(({ key, userId, attrs = {} }) => {
    const flag = flagMap.get(key) as any;
    if (!flag) return { key, enabled: false, variant: null };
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
    return { key, ...result };
  });

  return NextResponse.json(results);
}
