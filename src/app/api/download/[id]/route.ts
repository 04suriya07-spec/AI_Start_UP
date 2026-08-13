import { NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: productId } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify purchase
  const { data: purchase } = await supabase
    .from("purchases")
    .select("*, product:products(file_path, title)")
    .eq("buyer_id", user.id)
    .eq("product_id", productId)
    .gt("download_expires_at", new Date().toISOString())
    .single();

  if (!purchase) {
    return NextResponse.json({ error: "No valid purchase found" }, { status: 403 });
  }

  const filePath = (purchase.product as any)?.file_path;
  if (!filePath) {
    return NextResponse.json({ error: "File not available" }, { status: 404 });
  }

  // Generate signed URL (1 hour expiry)
  const serviceClient = await createServiceClient();
  const { data: signedData, error } = await serviceClient.storage
    .from("product-files")
    .createSignedUrl(filePath, 3600, {
      download: `${(purchase.product as any).title ?? "project"}.zip`,
    });

  if (error || !signedData) {
    return NextResponse.json({ error: "Could not generate download URL" }, { status: 500 });
  }

  return NextResponse.json({ url: signedData.signedUrl });
}
