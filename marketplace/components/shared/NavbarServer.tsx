import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import Navbar from "./Navbar";
import type { Profile } from "@/types";

async function NavbarData() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return <Navbar initialUser={null} />;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    return <Navbar initialUser={(profile as Profile) ?? null} />;
  } catch {
    return <Navbar initialUser={null} />;
  }
}

// Wrap in Suspense because Navbar uses useSearchParams (requires it in Next.js 15)
export default function NavbarServer() {
  return (
    <Suspense fallback={<Navbar initialUser={null} />}>
      <NavbarData />
    </Suspense>
  );
}
