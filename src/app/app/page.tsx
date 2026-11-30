import Link from "next/link";
import { dateShort, firstName, getSession, monthYear, nameOf, avatarColor } from "@/lib/data";
import { Icon } from "@/components/icons";
import { Pass } from "@/components/pass";

export const metadata = { title: "Übersicht" };

export default async function Overview() {
  const { supabase, user, profile } = await getSession();
  const me = profile!;
  const [{ data: alerts }, { data: cves }, { data: rooms }, { data: refs }, { data: linked }] = await Promise.all([
    supabase.from("job_alerts").select("category").eq("user_id", user!.id),
    supabase.from("cve_entries").select("id,product,published_at").order("published_at", { ascending: false }).limit(1),
    supabase.from("room_members").select("status,created_at,rooms(name)").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(2),
    supabase.from("profiles").select("id,display_name,discord_name,verified_at").eq("referred_by", user!.id),
    supabase.from("linked_accounts").select("platform,followers,show_on_pass").eq("user_id", user!.id),
  ]);
  const cats = (alerts ?? []).map((a) => a.category);
  const { data: jobs } = cats.length
    ? await supabase.from("jobs").select("id,title,category,created_at").in("category", cats).neq("owner", user!.id).eq("active", true).order("created_at", { ascending: false }).limit(3)
    : { data: [] as { id: string; title: string; category: string; created_at: string }[] };

  const news = [
    ...(jobs ?? []).map((j) => ({ i: "briefcase", t: j.title, d: `passt zu deinem Alert „${j.category}“, ${dateShort(j.created_at)}`, h: "/app/jobs", at: j.created_at })),
    ...(rooms ?? []).map((r) => ({ i: r.status === "joined" ? "lock-open" : "clock", t: (r.rooms as unknown as { name: string })?.name ?? "Raum", d: r.status === "joined" ? "du bist drin" : "deine Anfrage wird geprüft", h: "/app/raeume", at: r.created_at })),
    ...(cves ?? []).map((c) => ({ i: "shield", t: `${c.id} im ${c.product}`, d: "neu im Sicherheitsfeed", h: "/app/shield?tab=feed", at: c.published_at })),
  ].sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 4);

  const plats = Object.fromEntries((linked ?? []).filter((l) => l.show_on_pass).map((l) => [l.platform, l.followers]));
  return (
    <section>
      <div className="ph"><div><h1>Hey {firstName(me)}</h1><p className="lead">{news.length ? "Das ist neu für dich." : "Willkommen backstage. Hier landet alles, was für dich neu ist."}</p></div></div>
      <div className="g2">
        <div className="box"><h3>Neu für dich</h3>
          {news.length ? <div className="list">{news.map((n) => (
            <Link className="it" href={n.h} key={n.t + n.at}><span className="ico"><Icon name={n.i} /></span><div><div className="t">{n.t}</div><div className="d">{n.d}</div></div><Icon name="chevron-right" /></Link>
          ))}</div> : <div className="empty"><Icon name="bell" /><span>Noch nichts. Abonnier Job-Alerts oder schau in die Räume.</span><Link className="btn ghost sm" href="/app/jobs">Job-Alerts einstellen</Link></div>}
        </div>
        <div style={{ display: "grid", gap: 24 }}>
          <div className="box" style={{ background: "var(--green)", color: "#101512", boxShadow: "none", display: "grid", gridTemplateColumns: "auto minmax(0,1fr)", gap: 18, alignItems: "center" }}>
            <div id="tinyPass" style={{ paddingTop: 22 }}><Pass w={120} d={{ name: nameOf(me), handle: me.discord_name ?? "", role: me.roles[0] ?? "Mitglied", no: String(me.member_no ?? 0).padStart(4, "0"), since: monthYear(me.verified_at), plats }} /></div>
            <div><h3>Dein Pass ist fertig</h3><p style={{ margin: "8px 0 14px" }}>Teil ihn als Story, damit deine Leute sehen, wo du bist.</p><Link className="btn pri sm" href="/app/pass">Pass ansehen</Link></div>
          </div>
          <div className="box"><h3>Deine Empfehlungen</h3>
            {refs?.length ? <div className="list" style={{ marginTop: 6 }}>{refs.map((r) => (
              <div className="it" key={r.id}><span className="av" style={{ background: avatarColor(r.id) }}>{nameOf(r)[0]}</span><div><div className="t">{nameOf(r)}</div><div className="d">aufgenommen {r.verified_at ? dateShort(r.verified_at) : ""}</div></div><span className="tag ok">dabei</span></div>
            ))}</div> : <p className="small" style={{ fontSize: 15, margin: "6px 0 0" }}>Schick Leuten, für die du einstehst, den Link zur Aufnahme. Sie tragen dort deinen Discord-Namen <b>{me.discord_name}</b> ein.</p>}
            <p className="small" style={{ marginTop: 12 }}>Link: /aufnahme</p>
          </div>
        </div>
      </div>
    </section>
  );
}
