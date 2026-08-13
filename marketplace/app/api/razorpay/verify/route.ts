import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { verifySignature, calculateFees } from "@/lib/razorpay";

export async function POST(request: Request) {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    projectId,
  } = await request.json();

  // 1. Verify the payment signature
  const valid = verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
  if (!valid) {
    return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
  }

  // 2. Get authenticated user
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // 3. Fetch project
  const { data: project } = await supabase
    .from("projects")
    .select("price, creator_id")
    .eq("id", projectId)
    .single();

  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const { platformFee, creatorAmount } = calculateFees(project.price);

  // 4. Record the purchase
  const { error } = await supabase.from("purchases").upsert({
    buyer_id: user.id,
    project_id: projectId,
    amount: project.price,
    platform_fee: platformFee,
    creator_amount: creatorAmount,
    razorpay_order_id,
    razorpay_payment_id,
    stripe_payment_intent_id: null,
    stripe_transfer_id: null,
    status: "completed",
  });

  if (error) {
    console.error("Purchase insert error:", error);
    return NextResponse.json({ error: "Failed to record purchase" }, { status: 500 });
  }

  // 5. Increment sales count
  await supabase.rpc("increment_sales_count", { project_id: projectId });

  return NextResponse.json({ success: true });
}
