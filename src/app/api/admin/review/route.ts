import { NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "04suriya07@gmail.com").split(",");

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || !ADMIN_EMAILS.includes(user.email ?? "")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { queueId, productId, action, notes, rejectionReason } = await req.json();

  if (!["approve", "reject"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const serviceClient = await createServiceClient();

  // Update product status
  const { error: productError } = await serviceClient
    .from("products")
    .update({
      status: action === "approve" ? "approved" : "rejected",
      rejection_reason: action === "reject" ? rejectionReason : null,
    })
    .eq("id", productId);

  if (productError) {
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }

  // Update review queue
  await serviceClient
    .from("review_queue")
    .update({
      status: action === "approve" ? "approved" : "rejected",
      reviewed_by: user.id,
      notes: notes || null,
    })
    .eq("id", queueId);

  return NextResponse.json({ ok: true });
}
