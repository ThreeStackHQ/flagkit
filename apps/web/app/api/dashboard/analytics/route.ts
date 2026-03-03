import { NextResponse } from "next/server";
import { auth } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { workspaces, featureFlags, flagEvaluations } from "@flagkit/db";
import { eq, sql, count } from "drizzle-orm";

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
    return NextResponse.json({
      evalCallsThisMonth: workspace.evalCallsThisMonth ?? 0,
      flagStats: [],
    });
  }

  // Get evaluation stats per flag with true/false breakdown
  const statsRows = await (db as any)
    .select({
      flagId: flagEvaluations.flagId,
      totalEvals: count(),
      trueCount: sql<number>`count(*) filter (where ${flagEvaluations.result} = true)`,
      falseCount: sql<number>`count(*) filter (where ${flagEvaluations.result} = false)`,
    })
    .from(flagEvaluations)
    .where(sql`${flagEvaluations.flagId} in (${sql.join(flagIds.map((id: string) => sql`${id}`), sql`, `)})`)
    .groupBy(flagEvaluations.flagId);

  const flagMap = new Map(
    flags.map((f: { id: string; key: string; name: string }) => [f.id, f])
  );

  const flagStats = statsRows.map((row: { flagId: string; totalEvals: number; trueCount: number; falseCount: number }) => {
    const flag = flagMap.get(row.flagId) as { key: string; name: string } | undefined;
    const total = Number(row.totalEvals);
    const trueCount = Number(row.trueCount);
    const falseCount = Number(row.falseCount);
    return {
      flagId: row.flagId,
      flagKey: flag?.key ?? "unknown",
      flagName: flag?.name ?? "Unknown",
      totalEvals: total,
      truePercent: total > 0 ? Math.round((trueCount / total) * 100) : 0,
      falsePercent: total > 0 ? Math.round((falseCount / total) * 100) : 0,
    };
  });

  return NextResponse.json({
    evalCallsThisMonth: workspace.evalCallsThisMonth ?? 0,
    flagStats,
  });
}
