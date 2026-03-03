import { NextRequest } from "next/server";
import { authenticateApiKey } from "../../../../lib/apiAuth";
import { db } from "../../../../lib/db";
import { featureFlags } from "@flagkit/db";
import { eq } from "drizzle-orm";
import { addConnection, removeConnection } from "../../../../lib/sse";

export async function GET(req: NextRequest) {
  const apiAuth = await authenticateApiKey(req);
  if (!apiAuth) {
    return new Response("Unauthorized", { status: 401 });
  }

  const workspaceId = apiAuth.workspace.id;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // Send current state of all flags on connect
      const flags = await (db as any).query.featureFlags.findMany({
        where: eq(featureFlags.workspaceId, workspaceId),
      });
      for (const flag of flags) {
        const data = JSON.stringify({
          type: "flag_update",
          key: flag.key,
          enabled: flag.enabled,
          variants: flag.variants,
          rolloutPercentage: flag.rolloutPercentage,
          targeting_rules: flag.targetingRules,
        });
        controller.enqueue(encoder.encode(`data: ${data}\n\n`));
      }

      addConnection(workspaceId, controller as any);

      // Heartbeat ping every 30s
      const pingInterval = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          clearInterval(pingInterval);
        }
      }, 30_000);

      // Cleanup on close
      req.signal.addEventListener("abort", () => {
        clearInterval(pingInterval);
        removeConnection(workspaceId, controller as any);
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
