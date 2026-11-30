import { avatarColor, compact, getSession, nameOf } from "@/lib/data";
import { People, type Person } from "@/components/people";

export const metadata = { title: "Verzeichnis" };

export default async function Verzeichnis() {
  const { supabase, user } = await getSession();
  const [{ data: profiles }, { data: linked }] = await Promise.all([
    supabase.from("profiles").select("id,display_name,discord_name,roles,niche,wants").eq("status", "verified").order("member_no"),
    supabase.from("linked_accounts").select("user_id,platform,followers,show_on_pass").eq("show_on_pass", true),
  ]);
  const people: Person[] = (profiles ?? []).filter((p) => p.id !== user!.id).map((p) => ({
    id: p.id, name: nameOf(p), roles: p.roles, niche: p.niche, wants: p.wants, color: avatarColor(p.id),
    plats: (linked ?? []).filter((l) => l.user_id === p.id).map((l) => ({ platform: l.platform, followers: compact(l.followers) })),
  }));
  return (
    <section>
      <div className="ph"><div><h1>Verzeichnis</h1><p className="lead">Nur für Mitglieder sichtbar. Reichweite kommt aus verbundenen Accounts.</p></div></div>
      <People people={people} />
    </section>
  );
}
