import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../lib/auth";
import { getStripe } from "../../../../lib/stripe";
import { db } from "../../../../lib/db";
import { workspaces } from "@flagkit/db";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspace = await (db as any).query.workspaces.findFirst({
    where: eq(workspaces.ownerId, session.user.id),
  });
  if (!workspace?.stripeCustomerId) {
    return NextResponse.json({ error: "No billing account" }, { status: 400 });
  }

  const stripe = getStripe();
  const portalSession = await stripe.billingPortal.sessions.create({
    customer: workspace.stripeCustomerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing`,
  });
  return NextResponse.json({ url: portalSession.url });
}
