export default function AnalyticsPage() {
  const recentFlags = [
    { key: "new-onboarding", evals: 12849, enabled: 8294, rate: "64.5%" },
    { key: "ai-suggestions", evals: 0, enabled: 0, rate: "0%" },
    { key: "dark-mode-v2", evals: 9421, enabled: 9421, rate: "100%" },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-zinc-100 mb-2">Analytics</h1>
      <p className="text-zinc-400 text-sm mb-8">
        Flag evaluation metrics and usage trends.
      </p>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5">
          <p className="text-xs text-zinc-500 uppercase tracking-wide mb-1">
            Total Evaluations (30d)
          </p>
          <p className="text-3xl font-bold text-zinc-100">22,270</p>
          <p className="text-xs text-green-400 mt-1">+18% vs last month</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5">
          <p className="text-xs text-zinc-500 uppercase tracking-wide mb-1">
            P95 Latency
          </p>
          <p className="text-3xl font-bold text-zinc-100">3ms</p>
          <p className="text-xs text-zinc-500 mt-1">edge evaluation</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5">
          <p className="text-xs text-zinc-500 uppercase tracking-wide mb-1">
            Cache Hit Rate
          </p>
          <p className="text-3xl font-bold text-zinc-100">99.1%</p>
          <p className="text-xs text-zinc-500 mt-1">flag config cache</p>
        </div>
      </div>

      {/* Flag table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-300">
            Flag Evaluation Breakdown
          </h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800">
              <th className="text-left px-5 py-3 text-xs font-medium text-zinc-500 uppercase">
                Flag Key
              </th>
              <th className="text-right px-5 py-3 text-xs font-medium text-zinc-500 uppercase">
                Evaluations
              </th>
              <th className="text-right px-5 py-3 text-xs font-medium text-zinc-500 uppercase">
                Enabled
              </th>
              <th className="text-right px-5 py-3 text-xs font-medium text-zinc-500 uppercase">
                Enable Rate
              </th>
            </tr>
          </thead>
          <tbody>
            {recentFlags.map((flag, i) => (
              <tr
                key={flag.key}
                className="border-b border-zinc-800/50 hover:bg-zinc-800/30"
              >
                <td className="px-5 py-3 font-mono text-zinc-200">
                  {flag.key}
                </td>
                <td className="px-5 py-3 text-right text-zinc-300">
                  {flag.evals.toLocaleString()}
                </td>
                <td className="px-5 py-3 text-right text-zinc-300">
                  {flag.enabled.toLocaleString()}
                </td>
                <td className="px-5 py-3 text-right">
                  <span
                    className={`font-medium ${
                      flag.rate === "0%"
                        ? "text-zinc-600"
                        : "text-green-400"
                    }`}
                  >
                    {flag.rate}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* SDK Install snippet */}
      <div className="mt-6 bg-zinc-900 border border-zinc-800 rounded-lg p-5">
        <h3 className="text-sm font-semibold text-zinc-300 mb-3">
          Track Custom Attributes
        </h3>
        <pre className="text-xs bg-zinc-950 rounded p-4 text-green-400 overflow-x-auto">
          {`const { enabled } = await fk.isEnabled("new-onboarding", {
  userId: "user_abc123",
  attrs: {
    plan: "indie",
    country: "NL",
    signupDate: "2026-01-15"
  }
})`}
        </pre>
      </div>
    </div>
  );
}
