export default function BillingPage() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      features: ["3 flags", "1 environment", "10K eval/mo", "7-day audit log"],
      current: false,
    },
    {
      name: "Indie",
      price: "$9/mo",
      features: [
        "25 flags",
        "3 environments",
        "500K eval/mo",
        "12-month audit log",
        "Targeting rules",
        "A/B variants",
      ],
      current: true,
    },
    {
      name: "Pro",
      price: "$29/mo",
      features: [
        "Unlimited flags",
        "Unlimited environments",
        "Unlimited evals",
        "Forever audit log",
        "SSO / team members",
        "Dedicated support",
      ],
      current: false,
    },
  ];

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-2xl font-bold text-zinc-100 mb-2">Billing</h1>
      <p className="text-zinc-400 text-sm mb-8">
        Current plan: <span className="text-green-400 font-medium">Indie ($9/mo)</span>
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-xl p-6 border ${
              plan.current
                ? "border-green-500 bg-green-950/20"
                : "border-zinc-800 bg-zinc-900"
            }`}
          >
            {plan.current && (
              <span className="text-xs bg-green-600 text-white px-2 py-0.5 rounded-full mb-2 inline-block">
                Current Plan
              </span>
            )}
            <h3 className="text-lg font-bold text-zinc-100 mt-1">
              {plan.name}
            </h3>
            <p className="text-2xl font-bold text-zinc-100 mb-4">
              {plan.price}
            </p>
            <ul className="space-y-1.5">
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
            {!plan.current && (
              <button className="mt-5 w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium rounded-md transition-colors">
                {plan.name === "Free" ? "Downgrade" : "Upgrade"}
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5">
        <h2 className="text-sm font-semibold text-zinc-300 mb-3">
          Billing Portal
        </h2>
        <p className="text-sm text-zinc-500 mb-4">
          Manage your subscription, download invoices, and update payment method.
        </p>
        <form action="/api/stripe/portal" method="POST">
          <button
            type="submit"
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium rounded-md transition-colors"
          >
            Open Billing Portal
          </button>
        </form>
      </div>
    </div>
  );
}
