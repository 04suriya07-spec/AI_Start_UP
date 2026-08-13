import Stripe from "stripe";

export const PLATFORM_FEE_PERCENT = 20;

export function calculateFees(priceInCents: number) {
  const platformFee = Math.round(priceInCents * (PLATFORM_FEE_PERCENT / 100));
  const creatorAmount = priceInCents - platformFee;
  return { platformFee, creatorAmount };
}

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-04-22.dahlia",
      typescript: true,
    });
  }
  return _stripe;
}

// Convenience alias used in API routes
export { getStripe as stripe };
