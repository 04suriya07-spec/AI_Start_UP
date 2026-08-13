import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getStripe, calculateFees } from "@/lib/stripe";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await request.json();
  if (!projectId) return NextResponse.json({ error: "Missing projectId" }, { status: 400 });

  const { data: project } = await supabase
    .from("projects")
    .select("*, creator:profiles(*)")
    .eq("id", projectId)
    .eq("status", "published")
    .single();

  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (!project.stripe_price_id) return NextResponse.json({ error: "Payment not configured" }, { status: 400 });
  if (!project.creator?.stripe_account_id || !project.creator?.stripe_onboarding_complete) {
    return NextResponse.json({ error: "Creator payment not configured" }, { status: 400 });
  }

  const { platformFee } = calculateFees(project.price);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const stripe = getStripe();

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [{ price: project.stripe_price_id, quantity: 1 }],
    payment_intent_data: {
      application_fee_amount: platformFee,
      transfer_data: { destination: project.creator.stripe_account_id },
    },
    metadata: {
      project_id: project.id,
      buyer_id: user.id,
      creator_id: project.creator_id,
    },
    success_url: `${appUrl}/purchase/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/projects/${project.slug}`,
  });

  return NextResponse.json({ url: session.url });
}
