import { createHash } from "crypto";
import { db } from "./db";
import { workspaceApiKeys, workspaces } from "@flagkit/db";
import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, limit: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

export async function authenticateApiKey(req: NextRequest): Promise<{
  workspace: typeof workspaces.$inferSelect;
} | null> {
  const apiKey = req.headers.get("x-api-key");
  if (!apiKey) return null;

  // Rate limit: 1000/min per key
  if (!checkRateLimit(`key:${apiKey}`, 1000)) return null;
  // Rate limit: 60/min per IP
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  if (!checkRateLimit(`ip:${ip}`, 60)) return null;

  const keyHash = createHash("sha256").update(apiKey).digest("hex");
  const keyRow = await (db as any).query.workspaceApiKeys.findFirst({
    where: eq(workspaceApiKeys.keyHash, keyHash),
  });
  if (!keyRow) return null;

  const workspace = await (db as any).query.workspaces.findFirst({
    where: eq(workspaces.id, keyRow.workspaceId),
  });
  if (!workspace) return null;

  // Update lastUsedAt async
  (db as any).update(workspaceApiKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(workspaceApiKeys.id, keyRow.id))
    .then(() => {})
    .catch(() => {});

  return { workspace };
}
