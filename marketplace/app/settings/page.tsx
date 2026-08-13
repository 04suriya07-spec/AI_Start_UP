import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NavbarServer from "@/components/shared/NavbarServer";
import SettingsForm from "@/components/settings/SettingsForm";
import type { Profile } from "@/types";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirectTo=/settings");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/onboarding/role");

  return (
    <>
      <NavbarServer />
      <main className="min-h-screen bg-black" style={{ paddingTop: "80px" }}>
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">Profile Settings</h1>
            <p className="mt-1 text-slate-400">
              Update your public profile and account details
            </p>
          </div>
          <SettingsForm profile={profile as Profile} />
        </div>
      </main>
    </>
  );
}
