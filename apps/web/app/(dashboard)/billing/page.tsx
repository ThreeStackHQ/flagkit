import { auth } from "../../../lib/auth";
import { redirect } from "next/navigation";
import { db } from "../../../lib/db";
import { workspaces } from "@flagkit/db";
import { eq } from "drizzle-orm";
import Link from "next/link";

export const dynamic = "force-dynamic";

const plans = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    features: ["5 feature flags", "10,000 evaluations/mo", "Boolean flags only"],
  },
  {
    id: "indie",
    name: "Indie",
    price: "$9",
    period: "/mo",
    features: ["100 feature flags", "1M evaluations/mo", "Targeting rules"],
    highlight: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$29",
    period: "/mo",
    features: ["Unlimited flags", "Unlimited evals", "Priority support"],
  },
];

export default async function BillingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const workspace = await (db as any).query.workspaces.findFirst({
    where: eq(workspaces.ownerId, session.user.id),
  });
  if (!workspace) redirect("/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Billing</h1>
        <p className="mt-1 text-sm text-slate-400">Manage your plan and subscription</p>
      </div>

      <div className="rounded-xl bg-slate-900 border border-slate-800 p-5">
        <p className="text-xs text-slate-400 mb-1">Current Plan</p>
        <p className="text-lg font-bold text-indigo-400 capitalize">{workspace.plan}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = plan.id === workspace.plan;
          return (
            <div
              key={plan.id}
              className={`rounded-xl border p-5 ${
                plan.highlight
                  ? "border-indigo-500 bg-indigo-950/20"
                  : "border-slate-800 bg-slate-900"
              }`}
            >
              <p className="text-sm font-medium text-slate-400">{plan.name}</p>
              <div className="flex items-baseline gap-1 mt-1 mb-4">
                <span className="text-2xl font-extrabold text-white">{plan.price}</span>
                <span className="text-xs text-slate-400">{plan.period}</span>
              </div>
              <ul className="space-y-1.5 mb-5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs text-slate-300">
                    <span className="text-indigo-400">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              {isCurrent ? (
                <div className="w-full rounded-lg border border-indigo-500/50 py-2 text-center text-xs font-medium text-indigo-400">
                  Current Plan
                </div>
              ) : (
                <form action="/api/stripe/checkout" method="POST">
                  <input type="hidden" name="plan" value={plan.id} />
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-medium text-white hover:bg-indigo-500 transition-colors"
                  >
                    Upgrade to {plan.name}
                  </button>
                </form>
              )}
            </div>
          );
        })}
      </div>

      {workspace.plan !== "free" && (
        <div className="text-center">
          <form action="/api/stripe/portal" method="POST">
            <button
              type="submit"
              className="text-sm text-slate-400 hover:text-slate-300 underline underline-offset-2"
            >
              Manage billing & invoices →
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
