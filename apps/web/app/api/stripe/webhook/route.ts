import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "../../../../lib/stripe";
import { db } from "../../../../lib/db";
import { workspaces } from "@flagkit/db";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "No signature" }, { status: 400 });

  const body = await req.arrayBuffer();
  let event: any;
  try {
    event = getStripe().webhooks.constructEvent(
      Buffer.from(body),
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Webhook signature failed" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const workspaceId = session.metadata?.workspaceId;
    if (workspaceId) {
      const plan = session.metadata?.plan === "pro" ? "pro" : "indie";
      await (db as any).update(workspaces).set({
        plan,
        stripeCustomerId: session.customer,
        stripeSubscriptionId: session.subscription,
      }).where(eq(workspaces.id, workspaceId));
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object;
    await (db as any).update(workspaces).set({ plan: "free" })
      .where(eq(workspaces.stripeSubscriptionId, sub.id));
  }

  return NextResponse.json({ received: true });
}
