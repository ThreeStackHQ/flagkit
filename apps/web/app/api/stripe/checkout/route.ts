import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../lib/auth";
import { getStripe } from "../../../../lib/stripe";
import { db } from "../../../../lib/db";
import { workspaces } from "@flagkit/db";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { plan } = await req.json();
  const priceId = plan === "indie"
    ? (process.env.STRIPE_PRICE_INDIE ?? "price_indie_placeholder")
    : (process.env.STRIPE_PRICE_PRO ?? "price_pro_placeholder");

  const workspace = await (db as any).query.workspaces.findFirst({
    where: eq(workspaces.ownerId, session.user.id),
  });

  const stripe = getStripe();
  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    customer_email: session.user.email ?? undefined,
    metadata: { workspaceId: workspace?.id ?? "" },
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?upgraded=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing`,
  });

  return NextResponse.json({ url: checkoutSession.url });
}
