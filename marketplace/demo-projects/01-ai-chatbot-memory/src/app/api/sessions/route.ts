import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";

export async function GET() {
  const supabase = getServiceClient();
  const { data } = await supabase
    .from("chat_sessions")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(50);
  return NextResponse.json(data || []);
}

export async function POST(req: NextRequest) {
  const { model = "gpt-4o-mini" } = await req.json();
  const supabase = getServiceClient();
  const { data } = await supabase
    .from("chat_sessions")
    .insert({ model, title: "New Chat" })
    .select()
    .single();
  return NextResponse.json(data);
}
