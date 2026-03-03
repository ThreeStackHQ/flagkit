import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Nav */}
      <nav className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between border-b border-zinc-800">
        <span className="font-bold text-lg">🚩 FlagKit</span>
        <div className="flex items-center gap-4">
          <Link href="#pricing" className="text-sm text-zinc-400 hover:text-zinc-100">
            Pricing
          </Link>
          <Link href="/login" className="text-sm text-zinc-400 hover:text-zinc-100">
            Login
          </Link>
          <Link
            href="/login"
            className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded-md transition-colors"
          >
            Start Free →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 py-24 text-center">
        <p className="text-green-400 text-sm font-medium mb-4 tracking-wide uppercase">
          LaunchDarkly costs $200+/mo. This is $9.
        </p>
        <h1 className="text-5xl sm:text-6xl font-black leading-tight mb-6">
          Feature flags built for{" "}
          <span className="text-green-400">indie SaaS</span>
        </h1>
        <p className="text-xl text-zinc-400 mb-10 max-w-2xl mx-auto">
          Ship features safely with instant toggles, targeted rollouts, and A/B
          variants. Integrate in one line of JavaScript. No DevOps required.
        </p>

        {/* SDK code */}
        <pre className="text-left bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-sm text-green-400 max-w-xl mx-auto mb-10 overflow-x-auto">
          {`import { FlagKit } from "@flagkit/js"

const fk = new FlagKit({ apiKey: "fk_live_..." })

const { enabled } = await fk.isEnabled("new-checkout", {
  userId: user.id,
  attrs: { plan: "indie" }
})`}
        </pre>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/login"
            className="px-8 py-3.5 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-lg transition-colors text-lg"
          >
            Start for free →
          </Link>
          <Link
            href="#pricing"
            className="px-8 py-3.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-semibold rounded-lg transition-colors text-lg"
          >
            See pricing
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              icon: "⚡",
              title: "3ms P95 Latency",
              desc: "Flag evaluations happen at the edge with aggressive caching. Zero perceptible impact on your app.",
            },
            {
              icon: "🎯",
              title: "Targeted Rollouts",
              desc: "Roll out to specific users, user attributes, or percentages. Target by plan, country, signupDate, or anything.",
            },
            {
              icon: "📊",
              title: "Flag Analytics",
              desc: "See evaluation counts, enable rates, and trends per flag. Know which features are actually being used.",
            },
            {
              icon: "🔒",
              title: "Audit Log",
              desc: "Every flag change is logged with actor, IP, and timestamp. Immutable, append-only, always available.",
            },
            {
              icon: "🌐",
              title: "Multi-Environment",
              desc: "Separate flags for production, staging, and dev. No more manually reverting test flags in prod.",
            },
            {
              icon: "🏷️",
              title: "A/B Variants",
              desc: "Not just on/off — return string variants for testing different messages, colors, or algorithms.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-6"
            >
              <p className="text-3xl mb-3">{f.icon}</p>
              <h3 className="font-semibold text-zinc-100 mb-2">{f.title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-zinc-100 text-center mb-12">
          Simple pricing
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              name: "Free",
              price: "$0",
              period: "forever",
              features: ["3 flags", "1 environment", "10K eval/mo", "7-day audit log"],
              cta: "Get started",
              highlight: false,
            },
            {
              name: "Indie",
              price: "$9",
              period: "/mo",
              features: [
                "25 flags",
                "3 environments",
                "500K eval/mo",
                "12-month audit log",
                "Targeting rules",
                "A/B variants",
              ],
              cta: "Start Indie",
              highlight: true,
            },
            {
              name: "Pro",
              price: "$29",
              period: "/mo",
              features: [
                "Unlimited flags",
                "Unlimited environments",
                "Unlimited evals",
                "Forever audit log",
                "Team members",
                "Priority support",
              ],
              cta: "Start Pro",
              highlight: false,
            },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl p-6 border ${
                plan.highlight
                  ? "border-green-500 bg-green-950/20 scale-[1.02]"
                  : "border-zinc-800 bg-zinc-900"
              }`}
            >
              {plan.highlight && (
                <p className="text-xs text-green-400 font-medium mb-2">
                  Most popular
                </p>
              )}
              <h3 className="text-lg font-bold text-zinc-100">{plan.name}</h3>
              <p className="mb-4">
                <span className="text-3xl font-black text-zinc-100">
                  {plan.price}
                </span>
                <span className="text-zinc-500 text-sm">{plan.period}</span>
              </p>
              <ul className="space-y-2 mb-6">
                {plan.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-center gap-2 text-sm text-zinc-400"
                  >
                    <span className="text-green-500">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/login"
                className={`block w-full text-center py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  plan.highlight
                    ? "bg-green-600 hover:bg-green-500 text-white"
                    : "bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* Comparison */}
        <div className="mt-12 text-center">
          <p className="text-zinc-500 text-sm">
            vs.{" "}
            <span className="text-zinc-400">LaunchDarkly: $200+/mo</span>
            {" · "}
            <span className="text-zinc-400">Statsig: $150+/mo</span>
            {" · "}
            <span className="text-zinc-400">GrowthBook: open-source (self-hosted)</span>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8 px-6 text-center">
        <p className="text-zinc-600 text-sm">
          © 2026 FlagKit · A{" "}
          <a
            href="https://threestack.io"
            className="text-zinc-500 hover:text-zinc-300"
          >
            ThreeStack
          </a>{" "}
          product
        </p>
      </footer>
    </div>
  );
}
