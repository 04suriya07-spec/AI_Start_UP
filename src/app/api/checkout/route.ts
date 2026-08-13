import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { stripe, PLATFORM_FEE_PERCENT } from "@/lib/stripe/client";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { productId, bundleId } = await req.json();

  // Fetch product or bundle
  let item: any = null;
  let sellerStripeAccountId: string | null = null;
  let itemName = "";
  let itemPrice = 0;

  if (productId) {
    const { data } = await supabase
      .from("products")
      .select("*, seller:profiles(stripe_account_id, stripe_onboarding_complete)")
      .eq("id", productId)
      .eq("status", "approved")
      .single();

    if (!data) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    // Check not already purchased
    const { data: existing } = await supabase
      .from("purchases")
      .select("id")
      .eq("buyer_id", user.id)
      .eq("product_id", productId)
      .single();

    if (existing) return NextResponse.json({ error: "Already purchased" }, { status: 400 });

    item = data;
    itemName = data.title;
    itemPrice = data.discount_price ?? data.price;
    sellerStripeAccountId = data.seller?.stripe_onboarding_complete
      ? data.seller.stripe_account_id
      : null;
  } else if (bundleId) {
    const { data } = await supabase
      .from("bundles")
      .select("*, seller:profiles(stripe_account_id, stripe_onboarding_complete)")
      .eq("id", bundleId)
      .eq("status", "approved")
      .single();

    if (!data) return NextResponse.json({ error: "Bundle not found" }, { status: 404 });
    item = data;
    itemName = data.title;
    itemPrice = data.price;
    sellerStripeAccountId = data.seller?.stripe_onboarding_complete
      ? data.seller.stripe_account_id
      : null;
  } else {
    return NextResponse.json({ error: "Missing productId or bundleId" }, { status: 400 });
  }

  const platformFeeAmount = Math.round((itemPrice * PLATFORM_FEE_PERCENT) / 100);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  // Build Stripe session params
  const sessionParams: any = {
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "inr",
          product_data: { name: itemName },
          unit_amount: itemPrice,
        },
        quantity: 1,
      },
    ],
    success_url: `${appUrl}/dashboard/purchases?success=1`,
    cancel_url: `${appUrl}/products/${item.slug}`,
    customer_email: user.email,
    metadata: {
      buyer_id: user.id,
      product_id: productId ?? "",
      bundle_id: bundleId ?? "",
      platform_fee: platformFeeAmount,
    },
    payment_intent_data: {
      metadata: {
        buyer_id: user.id,
        product_id: productId ?? "",
        bundle_id: bundleId ?? "",
      },
    },
  };

  // Add Stripe Connect transfer if seller has account
  if (sellerStripeAccountId) {
    sessionParams.payment_intent_data.application_fee_amount = platformFeeAmount;
    sessionParams.payment_intent_data.transfer_data = {
      destination: sellerStripeAccountId,
    };
  }

  const session = await stripe.checkout.sessions.create(sessionParams);
  return NextResponse.json({ url: session.url });
}
