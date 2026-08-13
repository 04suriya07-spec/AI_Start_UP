import { NextResponse } from "next/server";
import { getStripe, calculateFees } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";
import type Stripe from "stripe";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature")!;

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const { project_id, buyer_id } = session.metadata ?? {};

    if (!project_id || !buyer_id) {
      return NextResponse.json({ error: "Missing metadata" }, { status: 400 });
    }

    const supabase = await createAdminClient();

    const { data: project } = await supabase
      .from("projects")
      .select("price")
      .eq("id", project_id)
      .single();

    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

    const { platformFee, creatorAmount } = calculateFees(project.price);
    const paymentIntent = session.payment_intent as string;

    await supabase.from("purchases").upsert({
      buyer_id,
      project_id,
      amount: project.price,
      platform_fee: platformFee,
      creator_amount: creatorAmount,
      stripe_payment_intent_id: paymentIntent,
      status: "completed",
    });

    await supabase.rpc("increment_sales_count", { project_id });
  }

  return NextResponse.json({ received: true });
}
