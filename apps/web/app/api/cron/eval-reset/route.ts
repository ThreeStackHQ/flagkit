import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../../lib/db";
import { workspaces } from "@flagkit/db";

export async function GET(req: NextRequest) {
  const secret = req.headers.get("x-cron-secret") ?? req.nextUrl.searchParams.get("secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await (db as any).update(workspaces).set({ evalCallsThisMonth: 0 });
  return NextResponse.json({ reset: true });
}
