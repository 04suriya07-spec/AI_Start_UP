import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe/client";
import { createServiceClient } from "@/lib/supabase/server";
import { generateDownloadToken, calculatePlatformFee } from "@/lib/utils";
import type Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const meta = session.metadata!;

    if (session.payment_status !== "paid") return NextResponse.json({ ok: true });

    const supabase = await createServiceClient();
    const price = session.amount_total ?? 0;
    const { platformFee, sellerAmount } = calculatePlatformFee(price, 20);

    const { error } = await supabase.from("purchases").insert({
      buyer_id: meta.buyer_id,
      product_id: meta.product_id || null,
      bundle_id: meta.bundle_id || null,
      amount_paid: price,
      platform_fee: platformFee,
      seller_amount: sellerAmount,
      stripe_payment_intent_id: session.payment_intent as string,
      download_token: generateDownloadToken(),
      download_expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });

    if (error) {
      console.error("[webhook] purchase insert error:", error);
      return NextResponse.json({ error: "DB insert failed" }, { status: 500 });
    }

    // Increment download count
    if (meta.product_id) {
      await supabase.rpc("increment_download_count", {
        p_product_id: meta.product_id,
      });
    }

    // Update seller stats
    if (meta.product_id) {
      const { data: product } = await supabase
        .from("products")
        .select("seller_id")
        .eq("id", meta.product_id)
        .single();

      if (product) {
        await supabase.rpc("update_seller_stats", {
          p_seller_id: product.seller_id,
          p_amount: sellerAmount,
        });
      }
    }
  }

  return NextResponse.json({ ok: true });
}
