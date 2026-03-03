import Link from "next/link";
import { Flag, ToggleLeft, Percent, Users, Check, ArrowRight } from "lucide-react";

function Navbar() {
  return (
    <nav className="border-b border-[#334155] bg-[#0f172a]/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500">
            <Flag className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-white">FlagKit</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm text-[#94a3b8] hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/login"
            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-400 transition-colors"
          >
            Start Free
          </Link>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center rounded-full border border-[#334155] bg-[#1e293b] px-4 py-1.5 text-xs text-[#94a3b8]">
            Used by 500+ indie hackers
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-[#f8fafc] sm:text-5xl lg:text-6xl">
            Ship Features With{" "}
            <span className="text-orange-400">Confidence</span>
          </h1>
          <p className="mt-6 text-lg text-[#94a3b8] max-w-2xl mx-auto">
            Feature flags for indie SaaS — boolean flags, percentage rollouts,
            user targeting. LaunchDarkly for $9/mo.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login"
              className="flex items-center gap-2 rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-400 transition-colors"
            >
              Start Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/docs"
              className="flex items-center gap-2 rounded-lg border border-[#334155] px-6 py-3 text-sm font-medium text-[#94a3b8] hover:text-white hover:border-slate-500 transition-colors"
            >
              View Docs
            </Link>
          </div>
        </div>

        {/* Code snippet */}
        <div className="mt-16 mx-auto max-w-xl">
          <div className="rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#334155]">
              <div className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
              <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/60" />
              <div className="h-2.5 w-2.5 rounded-full bg-green-500/60" />
              <span className="ml-2 text-xs text-slate-500">app.ts</span>
            </div>
            <pre className="p-5 text-sm leading-relaxed overflow-x-auto">
              <code>
                <span className="text-purple-400">const</span>{" "}
                <span className="text-[#f8fafc]">isEnabled</span>{" "}
                <span className="text-[#94a3b8]">=</span>{" "}
                <span className="text-purple-400">await</span>{" "}
                <span className="text-blue-400">fk</span>
                <span className="text-[#94a3b8]">.</span>
                <span className="text-yellow-300">evaluate</span>
                <span className="text-[#94a3b8]">(</span>
                <span className="text-green-400">{`'new-checkout'`}</span>
                <span className="text-[#94a3b8]">,</span>{" "}
                <span className="text-[#94a3b8]">{"{"}</span>{" "}
                <span className="text-[#f8fafc]">userId</span>{" "}
                <span className="text-[#94a3b8]">{"}"}</span>
                <span className="text-[#94a3b8]">);</span>
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      icon: ToggleLeft,
      title: "Boolean Flags",
      description: "Simple on/off for every feature. Ship with confidence using kill switches.",
    },
    {
      icon: Percent,
      title: "Percentage Rollouts",
      description: "Gradual rollouts from 1% to 100%. Reduce risk with incremental releases.",
    },
    {
      icon: Users,
      title: "User Targeting",
      description: "Target by userId, email, plan, or any attribute. Show features to the right users.",
    },
  ];

  return (
    <section className="py-24 border-t border-[#334155]">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-[#f8fafc]">
            Everything you need for feature flags
          </h2>
          <p className="mt-4 text-[#94a3b8]">
            Simple, powerful, and built for indie developers
          </p>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-lg bg-[#1e293b] border border-[#334155] p-6"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10">
                <feature.icon className="h-5 w-5 text-orange-400" />
              </div>
              <h3 className="text-lg font-semibold text-[#f8fafc]">{feature.title}</h3>
              <p className="mt-2 text-sm text-[#94a3b8] leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Integration() {
  return (
    <section className="py-24 border-t border-[#334155]">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-[#f8fafc]">Integrate in 30 seconds</h2>
          <p className="mt-4 text-[#94a3b8]">One package, three lines of code</p>
        </div>
        <div className="mx-auto max-w-xl">
          <div className="rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#334155]">
              <span className="text-xs text-slate-500">terminal</span>
            </div>
            <pre className="p-5 text-sm leading-relaxed">
              <code>
                <span className="text-[#94a3b8]">$</span>{" "}
                <span className="text-green-400">npm install @flagkit/js</span>
              </code>
            </pre>
          </div>
          <div className="mt-4 rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#334155]">
              <span className="text-xs text-slate-500">app.ts</span>
            </div>
            <pre className="p-5 text-sm leading-relaxed overflow-x-auto">
              <code>
                <span className="text-purple-400">import</span>{" "}
                <span className="text-[#f8fafc]">FlagKit</span>{" "}
                <span className="text-purple-400">from</span>{" "}
                <span className="text-green-400">{`'@flagkit/js'`}</span>
                <span className="text-[#94a3b8]">;</span>
                {"\n\n"}
                <span className="text-purple-400">const</span>{" "}
                <span className="text-[#f8fafc]">fk</span>{" "}
                <span className="text-[#94a3b8]">=</span>{" "}
                <span className="text-yellow-300">FlagKit</span>
                <span className="text-[#94a3b8]">(</span>
                <span className="text-green-400">{`'fk_live_...'`}</span>
                <span className="text-[#94a3b8]">);</span>
                {"\n"}
                <span className="text-purple-400">const</span>{" "}
                <span className="text-[#f8fafc]">on</span>{" "}
                <span className="text-[#94a3b8]">=</span>{" "}
                <span className="text-purple-400">await</span>{" "}
                <span className="text-blue-400">fk</span>
                <span className="text-[#94a3b8]">.</span>
                <span className="text-yellow-300">evaluate</span>
                <span className="text-[#94a3b8]">(</span>
                <span className="text-green-400">{`'new-checkout'`}</span>
                <span className="text-[#94a3b8]">,</span>{" "}
                <span className="text-[#94a3b8]">{"{"}</span>{" "}
                <span className="text-[#f8fafc]">userId</span>{" "}
                <span className="text-[#94a3b8]">{"}"}</span>
                <span className="text-[#94a3b8]">);</span>
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

function Comparison() {
  const providers = [
    {
      name: "FlagKit",
      price: "$9/mo",
      highlight: true,
      features: ["Unlimited flags", "1M evals/day", "User targeting", "Audit log"],
    },
    {
      name: "LaunchDarkly",
      price: "$400+/mo",
      highlight: false,
      features: ["Per-seat/flag pricing", "$400+/mo for teams", "Complex setup", "Enterprise focus"],
    },
    {
      name: "Split.io",
      price: "$75+/mo",
      highlight: false,
      features: ["Enterprise pricing", "Steep learning curve", "$75+/mo minimum", "Over-engineered"],
    },
  ];

  return (
    <section className="py-24 border-t border-[#334155]">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-[#f8fafc]">
            Stop overpaying for feature flags
          </h2>
          <p className="mt-4 text-[#94a3b8]">
            Compare FlagKit to the enterprise alternatives
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {providers.map((p) => (
            <div
              key={p.name}
              className={`rounded-lg border p-6 ${
                p.highlight
                  ? "bg-[#1e293b] border-orange-500/50 ring-1 ring-orange-500/20"
                  : "bg-[#1e293b] border-[#334155]"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-[#f8fafc]">{p.name}</h3>
                {p.highlight && (
                  <span className="text-xs rounded-full bg-orange-500/10 text-orange-400 px-2 py-0.5 font-medium">
                    Best value
                  </span>
                )}
              </div>
              <p className={`text-3xl font-bold mb-6 ${p.highlight ? "text-orange-400" : "text-[#94a3b8]"}`}>
                {p.price}
              </p>
              <ul className="space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-[#94a3b8]">
                    <Check className={`h-4 w-4 mt-0.5 flex-shrink-0 ${p.highlight ? "text-orange-400" : "text-slate-600"}`} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      features: ["5 flags", "10k evals/month", "Boolean flags", "Community support"],
      cta: "Start Free",
      highlighted: false,
    },
    {
      name: "Indie",
      price: "$9",
      period: "/mo",
      features: [
        "100 flags",
        "500k evals/month",
        "User targeting",
        "Audit log",
        "Percentage rollouts",
        "Email support",
      ],
      cta: "Start Free",
      highlighted: true,
    },
    {
      name: "Pro",
      price: "$29",
      period: "/mo",
      features: [
        "Unlimited flags",
        "1M evals/month",
        "Custom targeting rules",
        "SSO",
        "Priority support",
        "Advanced analytics",
      ],
      cta: "Start Free",
      highlighted: false,
    },
  ];

  return (
    <section id="pricing" className="py-24 border-t border-[#334155]">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-[#f8fafc]">Simple, transparent pricing</h2>
          <p className="mt-4 text-[#94a3b8]">Start free, upgrade when you need more</p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 max-w-4xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-lg border p-6 flex flex-col ${
                plan.highlighted
                  ? "bg-[#1e293b] border-orange-500/50 ring-1 ring-orange-500/20"
                  : "bg-[#1e293b] border-[#334155]"
              }`}
            >
              <h3 className="text-lg font-semibold text-[#f8fafc]">{plan.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className={`text-4xl font-bold ${plan.highlighted ? "text-orange-400" : "text-[#f8fafc]"}`}>
                  {plan.price}
                </span>
                <span className="text-sm text-[#94a3b8]">{plan.period}</span>
              </div>
              <ul className="mt-6 space-y-3 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-[#94a3b8]">
                    <Check className={`h-4 w-4 mt-0.5 flex-shrink-0 ${plan.highlighted ? "text-orange-400" : "text-slate-500"}`} />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/login"
                className={`mt-6 block text-center rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  plan.highlighted
                    ? "bg-orange-500 text-white hover:bg-orange-400"
                    : "border border-[#334155] text-[#94a3b8] hover:text-white hover:border-slate-500"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-[#334155] py-12">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-orange-500">
              <Flag className="h-3 w-3 text-white" />
            </div>
            <span className="text-sm font-semibold text-white">FlagKit</span>
          </div>
          <p className="text-xs text-[#94a3b8]">
            &copy; {new Date().getFullYear()} ThreeStack. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0f172a]">
      <Navbar />
      <Hero />
      <Features />
      <Integration />
      <Comparison />
      <Pricing />
      <Footer />
    </div>
  );
}
