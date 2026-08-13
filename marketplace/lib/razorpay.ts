import Razorpay from "razorpay";
import crypto from "crypto";

let instance: Razorpay | null = null;

export function getRazorpay() {
  if (!instance) {
    instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
  }
  return instance;
}

/** Platform takes 20%, creator keeps 80% */
export function calculateFees(amountPaise: number) {
  const platformFee = Math.round(amountPaise * 0.2);
  const creatorAmount = amountPaise - platformFee;
  return { platformFee, creatorAmount };
}

/** Verify that a payment callback came from Razorpay */
export function verifySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const body = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(body)
    .digest("hex");
  return expected === signature;
}
