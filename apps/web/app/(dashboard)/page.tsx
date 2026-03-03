export default function DashboardOverviewPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-zinc-100 mb-2">Overview</h1>
      <p className="text-zinc-400 mb-8">Your feature flag activity at a glance.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Flags", value: "—", desc: "active flags" },
          { label: "Evaluations Today", value: "—", desc: "flag checks" },
          { label: "Environments", value: "—", desc: "configured" },
          { label: "Monthly Usage", value: "—", desc: "of limit" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-zinc-900 border border-zinc-800 rounded-lg p-5"
          >
            <p className="text-xs text-zinc-500 uppercase tracking-wide mb-1">
              {stat.label}
            </p>
            <p className="text-3xl font-bold text-zinc-100">{stat.value}</p>
            <p className="text-xs text-zinc-500 mt-1">{stat.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5">
        <h2 className="text-sm font-semibold text-zinc-300 mb-3">
          Quick Start
        </h2>
        <pre className="text-xs bg-zinc-950 rounded p-4 text-green-400 overflow-x-auto">
          {`import { FlagKit } from "@flagkit/js"

const fk = new FlagKit({ apiKey: "fk_live_..." })

const { enabled } = await fk.isEnabled("new-onboarding", {
  userId: user.id,
  attrs: { plan: "indie" }
})`}
        </pre>
      </div>
    </div>
  );
}
