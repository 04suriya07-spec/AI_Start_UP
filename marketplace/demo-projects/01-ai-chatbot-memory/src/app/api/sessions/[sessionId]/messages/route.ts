import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";

export async function GET(
  _req: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  const supabase = getServiceClient();
  const { data } = await supabase
    .from("chat_messages")
    .select("*")
    .eq("session_id", params.sessionId)
    .order("created_at", { ascending: true });
  return NextResponse.json(data || []);
}
