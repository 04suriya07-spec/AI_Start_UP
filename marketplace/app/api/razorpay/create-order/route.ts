import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getRazorpay } from "@/lib/razorpay";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await request.json();
  if (!projectId) return NextResponse.json({ error: "Missing projectId" }, { status: 400 });

  const { data: project } = await supabase
    .from("projects")
    .select("id, title, price, creator_id, slug")
    .eq("id", projectId)
    .eq("status", "published")
    .single();

  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (project.price === 0) return NextResponse.json({ error: "Use claim-free for free projects" }, { status: 400 });

  const razorpay = getRazorpay();

  const order = await razorpay.orders.create({
    amount: project.price, // already in paise
    currency: "INR",
    notes: {
      project_id: project.id,
      buyer_id: user.id,
      creator_id: project.creator_id,
    },
  });

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    projectTitle: project.title,
    projectSlug: project.slug,
  });
}
