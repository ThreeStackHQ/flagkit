import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "FlagKit — Feature Flags for Indie SaaS",
  description:
    "Kill-switch your risky features. Ship with confidence. Feature flags, percentage rollouts, and user targeting — LaunchDarkly for $9/mo.",
  openGraph: {
    title: "FlagKit — Feature Flags for Indie SaaS",
    description: "Kill-switch your risky features. Ship with confidence.",
    type: "website",
  },
};

const features = [
  {
    icon: "⚡",
    title: "Instant Kill-switch",
    description:
      "Disable any feature in milliseconds without a deployment. Ship fast, stay safe.",
  },
  {
    icon: "🎯",
    title: "Percentage Rollouts",
    description:
      "Roll out to 10% of users, watch the metrics, then scale to 100%. No big-bang releases.",
  },
  {
    icon: "👥",
    title: "User Targeting",
    description:
      "Target by plan, email, custom attributes. Show beta features to your best customers.",
  },
];

const pricing = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    flags: "5 flags",
    evals: "10K evals/mo",
    features: [
      "5 feature flags",
      "10,000 evaluations/mo",
      "Boolean flags only",
      "API access",
      "Community support",
    ],
    cta: "Start Free",
    highlight: false,
  },
  {
    name: "Indie",
    price: "$9",
    period: "/mo",
    flags: "100 flags",
    evals: "1M evals/mo",
    features: [
      "100 feature flags",
      "1M evaluations/mo",
      "Boolean + Variant flags",
      "Targeting rules",
      "Percentage rollouts",
      "Email support",
    ],
    cta: "Start Indie",
    highlight: true,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/mo",
    flags: "Unlimited flags",
    evals: "Unlimited evals",
    features: [
      "Unlimited feature flags",
      "Unlimited evaluations",
      "All Indie features",
      "Priority support",
      "Custom integrations",
      "SLA guarantee",
    ],
    cta: "Start Pro",
    highlight: false,
  },
];

const competitors = [
  { name: "LaunchDarkly", price: "$200+/mo", note: "Enterprise pricing" },
  { name: "Split.io", price: "$25+/mo", note: "Complex setup" },
  { name: "Unleash", price: "Self-hosted", note: "Your ops burden" },
  { name: "FlagKit", price: "$9/mo", note: "For indie builders", highlight: true },
];

const testimonials = [
  {
    quote:
      "We used to redeploy just to disable a broken feature. With FlagKit, it's one click. Saved us twice in production.",
    name: "Marcus Chen",
    role: "CTO @ Shipfast",
  },
  {
    quote:
      "LaunchDarkly was $240/mo for our team. FlagKit does 90% of what we need at $9. It's a no-brainer.",
    name: "Priya Sharma",
    role: "Founder @ FormStack",
  },
  {
    quote:
      "The targeting rules are exactly what I needed for our beta. Set it up in 5 minutes, no SDK gymnastics.",
    name: "Alex Torres",
    role: "Lead Dev @ LaunchLoop",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/60 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600">
              <span className="text-sm">🚩</span>
            </div>
            <span className="font-bold text-white tracking-tight">FlagKit</span>
          </div>
          <Link
            href="/login"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-20 pb-24 sm:px-6">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/30 via-transparent to-transparent pointer-events-none" />
        <div className="relative mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-950/50 px-3 py-1 text-xs font-medium text-indigo-300 mb-6">
            🚩 LaunchDarkly for $9/mo
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-white leading-tight tracking-tight">
            Feature flags for{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              indie SaaS
            </span>
          </h1>
          <p className="mt-5 text-lg text-slate-400 max-w-xl mx-auto leading-relaxed">
            Kill-switch your risky features. Ship with confidence. Percentage rollouts, user
            targeting, and instant toggles — without the enterprise price tag.
          </p>

          {/* Code snippet */}
          <div className="mt-8 inline-block rounded-xl bg-slate-900 border border-slate-700 px-5 py-4 text-left font-mono text-sm text-slate-300 shadow-2xl">
            <span className="text-slate-500">// One line to check a flag</span>
            <br />
            <span className="text-indigo-400">const</span>{" "}
            <span className="text-slate-200">{"{ enabled }"}</span>{" "}
            <span className="text-slate-400">=</span>{" "}
            <span className="text-purple-400">await</span>{" "}
            <span className="text-blue-400">fk</span>
            <span className="text-slate-400">.</span>
            <span className="text-green-400">isEnabled</span>
            <span className="text-slate-400">(</span>
            <span className="text-yellow-300">&ldquo;new-checkout&rdquo;</span>
            <span className="text-slate-400">,{" "}</span>
            <span className="text-slate-300">{"{ userId }"}</span>
            <span className="text-slate-400">)</span>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login"
              className="w-full sm:w-auto rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-semibold text-white hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-900/30"
            >
              Start Free →
            </Link>
            <a
              href="#pricing"
              className="w-full sm:w-auto rounded-xl border border-slate-700 px-8 py-3.5 text-base font-medium text-slate-300 hover:bg-slate-800 transition-colors"
            >
              See Pricing
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold text-white mb-12">
            Everything you need, nothing you don&apos;t
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl bg-slate-900 border border-slate-800 p-6 hover:border-indigo-500/50 transition-colors"
              >
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="text-base font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="px-4 py-16 sm:px-6 bg-slate-900/40">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-2xl font-bold text-white mb-8">
            You&apos;re not an enterprise. Stop paying like one.
          </h2>
          <div className="rounded-xl border border-slate-800 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900">
                  <th className="px-5 py-3 text-left text-xs font-medium text-slate-400 uppercase">Tool</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-slate-400 uppercase">Price</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-slate-400 uppercase">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {competitors.map((c) => (
                  <tr
                    key={c.name}
                    className={c.highlight ? "bg-indigo-950/40" : ""}
                  >
                    <td className="px-5 py-3.5 font-medium text-white">
                      {c.highlight && <span className="mr-2">🚩</span>}
                      {c.name}
                    </td>
                    <td className={`px-5 py-3.5 font-mono ${c.highlight ? "text-indigo-400 font-bold" : "text-slate-400 line-through"}`}>
                      {c.price}
                    </td>
                    <td className={`px-5 py-3.5 text-xs ${c.highlight ? "text-indigo-300" : "text-slate-500"}`}>
                      {c.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-bold text-white mb-3">Simple pricing</h2>
          <p className="text-center text-slate-400 mb-10">Start free. No credit card required.</p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {pricing.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-xl border p-6 relative ${
                  plan.highlight
                    ? "border-indigo-500 bg-indigo-950/30 shadow-lg shadow-indigo-900/20"
                    : "border-slate-800 bg-slate-900"
                }`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className="mb-4">
                  <p className="text-sm font-medium text-slate-400">{plan.name}</p>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-extrabold text-white">{plan.price}</span>
                    <span className="text-sm text-slate-400">{plan.period}</span>
                  </div>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                      <span className="text-indigo-400 flex-shrink-0">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/login"
                  className={`block w-full rounded-lg py-2.5 text-center text-sm font-semibold transition-colors ${
                    plan.highlight
                      ? "bg-indigo-600 text-white hover:bg-indigo-500"
                      : "border border-slate-700 text-slate-200 hover:bg-slate-800"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-4 py-16 sm:px-6 bg-slate-900/40">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-bold text-white mb-10">
            Loved by indie builders
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="rounded-xl bg-slate-900 border border-slate-800 p-5"
              >
                <p className="text-sm text-slate-300 leading-relaxed mb-4">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ship faster. Break less.
          </h2>
          <p className="text-slate-400 mb-8">
            Start with the free plan and upgrade when you&apos;re ready.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-semibold text-white hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-900/30"
          >
            Get Started Free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-indigo-600">
              <span className="text-xs">🚩</span>
            </div>
            <span className="text-sm font-bold text-white">FlagKit</span>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} ThreeStack. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-xs text-slate-500">
            <Link href="/login" className="hover:text-slate-300">Sign In</Link>
            <a href="mailto:hello@threestack.io" className="hover:text-slate-300">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
