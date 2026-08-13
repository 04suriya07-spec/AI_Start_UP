import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";
  const role = searchParams.get("role"); // passed from signup page Google OAuth

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const userId = data.user.id;

      // If role was passed (from signup), update it on the profile
      if (role === "creator" || role === "buyer") {
        await supabase
          .from("profiles")
          .update({ role })
          .eq("id", userId);
      }

      // Determine redirect: new users who signed up without a role go to onboarding
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, created_at")
        .eq("id", userId)
        .single();

      // If it's a brand-new Google OAuth user (no role passed), send to onboarding
      const isNew =
        profile &&
        !role &&
        new Date(profile.created_at).getTime() > Date.now() - 60_000;

      if (isNew) {
        return NextResponse.redirect(`${origin}/onboarding/role`);
      }

      // Redirect: explicit next param, or /dashboard (landing)
      const destination = next !== "/" ? next : "/dashboard";
      return NextResponse.redirect(`${origin}${destination}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
