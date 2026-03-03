// In-memory SSE connections per workspace
const connections = new Map<string, Set<ReadableStreamDefaultController>>();

export function addConnection(workspaceId: string, controller: ReadableStreamDefaultController) {
  if (!connections.has(workspaceId)) connections.set(workspaceId, new Set());
  connections.get(workspaceId)!.add(controller);
}

export function removeConnection(workspaceId: string, controller: ReadableStreamDefaultController) {
  connections.get(workspaceId)?.delete(controller);
}

export function broadcastFlagUpdate(workspaceId: string, flag: any) {
  const conns = connections.get(workspaceId);
  if (!conns) return;
  const data = JSON.stringify({
    type: "flag_update",
    key: flag.key,
    enabled: flag.enabled,
    variants: flag.variants,
    rolloutPercentage: flag.rolloutPercentage,
    targeting_rules: flag.targetingRules,
  });
  for (const controller of conns) {
    try {
      controller.enqueue(`data: ${data}\n\n`);
    } catch {
      conns.delete(controller);
    }
  }
}
