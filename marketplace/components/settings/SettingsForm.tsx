"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import type { Profile } from "@/types";

interface Props {
  profile: Profile;
}

export default function SettingsForm({ profile }: Props) {
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [website, setWebsite] = useState(profile.website ?? "");
  const [twitter, setTwitter] = useState(profile.twitter ?? "");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const initials =
    fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "U";

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim() || null,
        bio: bio.trim() || null,
        website: website.trim() || null,
        twitter: twitter.trim() || null,
      })
      .eq("id", profile.id);

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Profile updated!");
    router.refresh();
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Avatar + role badge */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 flex items-center gap-5">
        <Avatar className="h-16 w-16" style={{ boxShadow: "0 0 0 2px rgba(139,92,246,0.4)" }}>
          <AvatarImage src={profile.avatar_url ?? ""} />
          <AvatarFallback
            className="text-xl font-bold text-white"
            style={{ background: "linear-gradient(135deg, #8b5cf6, #6d28d9)" }}
          >
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="font-semibold text-white">{profile.email}</div>
          <span
            className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
              profile.role === "admin"
                ? "bg-red-900/50 text-red-400"
                : profile.role === "creator"
                ? "bg-violet-900/50 text-violet-400"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {profile.role}
          </span>
        </div>
      </div>

      {/* Profile fields */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 space-y-5">
        <h2 className="font-semibold text-white">Public Profile</h2>

        <div>
          <Label className="text-slate-300">Full Name</Label>
          <Input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="mt-1 border-white/10 bg-slate-800 text-white placeholder:text-slate-500"
          />
        </div>

        <div>
          <Label className="text-slate-300">
            Bio{" "}
            <span className="text-slate-500 text-xs">(shown on your projects)</span>
          </Label>
          <Textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell buyers about yourself..."
            rows={3}
            maxLength={300}
            className="mt-1 border-white/10 bg-slate-800 text-white placeholder:text-slate-500 resize-none"
          />
          <div className="mt-1 text-right text-xs text-slate-500">{bio.length}/300</div>
        </div>

        <div>
          <Label className="text-slate-300">Website</Label>
          <Input
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://yoursite.com"
            className="mt-1 border-white/10 bg-slate-800 text-white placeholder:text-slate-500"
          />
        </div>

        <div>
          <Label className="text-slate-300">Twitter / X</Label>
          <div className="relative mt-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">@</span>
            <Input
              value={twitter}
              onChange={(e) => setTwitter(e.target.value)}
              placeholder="yourhandle"
              className="pl-7 border-white/10 bg-slate-800 text-white placeholder:text-slate-500"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          className="border-white/20 text-white hover:bg-white/10"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1 bg-violet-600 hover:bg-violet-700"
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save Changes
        </Button>
      </div>
    </form>
  );
}
