import { redirect } from "next/navigation";
import { AppShell, type CmdItem } from "@/components/app-shell";
import { avatarColor, getSession, nameOf, rankAtLeast } from "@/lib/data";

export const metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user, profile } = await getSession();
  if (!user) redirect("/aufnahme?login=1");
  if (!profile || profile.status !== "verified") redirect("/aufnahme");
  const [{ data: people }, { data: rooms }, { data: jobs }] = await Promise.all([
    supabase.from("profiles").select("id,display_name,discord_name").eq("status", "verified").limit(200),
    supabase.from("rooms").select("name").order("sort"),
    supabase.from("jobs").select("title").eq("active", true).limit(100),
  ]);
  const index: CmdItem[] = [
    ...(people ?? []).map((p) => ({ t: nameOf(p), k: "Mitglied", h: "/app/verzeichnis", i: "users" })),
    ...(rooms ?? []).map((r) => ({ t: r.name, k: "Raum", h: "/app/raeume", i: "lock" })),
    ...(jobs ?? []).map((j) => ({ t: j.title, k: "Job", h: "/app/jobs", i: "briefcase" })),
    { t: "Mein Pass", k: "Seite", h: "/app/pass", i: "id-card" },
    { t: "Person prüfen", k: "Shield", h: "/app/shield", i: "shield" },
  ];
  const me = nameOf(profile);
  return <AppShell me={me} mono={me[0].toUpperCase()} color={avatarColor(profile.id)} staff={rankAtLeast(profile, "staff")} index={index}>{children}</AppShell>;
}
