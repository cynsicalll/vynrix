import { createClient } from "./supabase/server";

export type Rank = "member" | "staff" | "admin" | "owner";
export type Profile = {
  id: string; discord_id: string | null; discord_name: string | null; display_name: string | null;
  avatar_url: string | null; member_no: number | null; roles: string[]; rank: Rank;
  status: "guest" | "pending" | "verified" | "revoked"; niche: string | null; wants: string | null;
  created_at: string; verified_at: string | null; referred_by: string | null;
};
export type Linked = { user_id: string; platform: string; handle: string; followers: number; show_on_pass: boolean };

const RANKS: Rank[] = ["member", "staff", "admin", "owner"];
export const rankAtLeast = (p: Profile | null, r: Rank) => !!p && p.status === "verified" && RANKS.indexOf(p.rank) >= RANKS.indexOf(r);
export const isShield = (p: Profile | null) =>
  !!p && p.status === "verified" && (rankAtLeast(p, "staff") || p.roles.some((x) => x === "Administrator" || x === "Moderator"));

export async function getSession() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null as Profile | null };
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return { supabase, user, profile: (profile as Profile) ?? null };
}

export * from "./format";
