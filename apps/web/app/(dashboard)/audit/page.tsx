export default function AuditLogPage() {
  const entries = [
    {
      id: "1",
      action: "flag.enabled",
      flagKey: "new-onboarding",
      actor: "ruud@threestack.io",
      meta: "enabled=true",
      ip: "185.12.x.x",
      ts: "2026-03-03 21:15",
    },
    {
      id: "2",
      action: "flag.rollout_updated",
      flagKey: "new-onboarding",
      actor: "ruud@threestack.io",
      meta: "rollout 0% → 50%",
      ip: "185.12.x.x",
      ts: "2026-03-03 21:14",
    },
    {
      id: "3",
      action: "flag.created",
      flagKey: "ai-suggestions",
      actor: "ruud@threestack.io",
      meta: "new flag",
      ip: "185.12.x.x",
      ts: "2026-03-01 09:32",
    },
    {
      id: "4",
      action: "apikey.created",
      flagKey: "—",
      actor: "ruud@threestack.io",
      meta: "key: fk_live_xxx***",
      ip: "185.12.x.x",
      ts: "2026-02-28 14:05",
    },
    {
      id: "5",
      action: "plan.changed",
      flagKey: "—",
      actor: "system",
      meta: "free → indie ($9/mo)",
      ip: "stripe",
      ts: "2026-02-15 12:00",
    },
  ];

  const actionColor = (action: string) => {
    if (action.includes("enabled") || action.includes("created"))
      return "text-green-400";
    if (action.includes("deleted") || action.includes("disabled"))
      return "text-red-400";
    return "text-yellow-400";
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Audit Log</h1>
          <p className="text-zinc-400 text-sm mt-1">
            All workspace events — immutable, append-only.
          </p>
        </div>
        <a
          href="/api/v1/audit?format=csv"
          className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm rounded-md transition-colors"
        >
          Export CSV
        </a>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800">
              <th className="text-left px-5 py-3 text-xs font-medium text-zinc-500 uppercase">
                Action
              </th>
              <th className="text-left px-5 py-3 text-xs font-medium text-zinc-500 uppercase">
                Flag
              </th>
              <th className="text-left px-5 py-3 text-xs font-medium text-zinc-500 uppercase">
                Actor
              </th>
              <th className="text-left px-5 py-3 text-xs font-medium text-zinc-500 uppercase">
                Details
              </th>
              <th className="text-right px-5 py-3 text-xs font-medium text-zinc-500 uppercase">
                Timestamp
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr
                key={entry.id}
                className="border-b border-zinc-800/50 hover:bg-zinc-800/20"
              >
                <td className="px-5 py-3">
                  <span
                    className={`font-mono text-xs ${actionColor(entry.action)}`}
                  >
                    {entry.action}
                  </span>
                </td>
                <td className="px-5 py-3 font-mono text-xs text-zinc-400">
                  {entry.flagKey}
                </td>
                <td className="px-5 py-3 text-xs text-zinc-400">
                  {entry.actor}
                </td>
                <td className="px-5 py-3 text-xs text-zinc-500">
                  {entry.meta}
                </td>
                <td className="px-5 py-3 text-right text-xs text-zinc-600">
                  {entry.ts}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-zinc-600 mt-3 text-center">
        Audit logs are immutable and retained for 12 months on Indie plan, forever on Pro.
      </p>
    </div>
  );
}
