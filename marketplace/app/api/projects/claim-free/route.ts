import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await request.json();
  if (!projectId) return NextResponse.json({ error: "Missing projectId" }, { status: 400 });

  const { data: project } = await supabase
    .from("projects")
    .select("id, price, creator_id")
    .eq("id", projectId)
    .eq("status", "published")
    .single();

  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (project.price !== 0) return NextResponse.json({ error: "Project is not free" }, { status: 400 });

  const { error } = await supabase.from("purchases").upsert({
    buyer_id: user.id,
    project_id: projectId,
    amount: 0,
    platform_fee: 0,
    creator_amount: 0,
    stripe_payment_intent_id: `free_${user.id}_${projectId}`,
    status: "completed",
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
