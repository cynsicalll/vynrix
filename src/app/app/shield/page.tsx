import Link from "next/link";
import { dateShort, getSession, isShield, nameOf } from "@/lib/data";
import { confirmReport } from "@/app/actions";
import { ReportDialog } from "@/components/forms";
import { Icon } from "@/components/icons";

export const metadata = { title: "Shield" };
const STACKS = ["Alle", "Linux", "Windows", "Java", "Minecraft", "Discord", "PHP"];

export default async function Shield({ searchParams }: { searchParams: Promise<{ tab?: string; q?: string; stack?: string }> }) {
  const sp = await searchParams; const tab = sp.tab ?? "check";
  const { supabase, user, profile } = await getSession();
  const allowed = isShield(profile);
  const tabs = [["check", "Person prüfen"], ["feed", "Sicherheitsfeed"], ...(allowed ? [["offen", "Offene Meldungen"]] : [])];

  let body: React.ReactNode = null;
  if (tab === "feed") {
    let q = supabase.from("cve_entries").select("*").order("published_at", { ascending: false }).limit(100);
    if (sp.stack && sp.stack !== "Alle") q = q.eq("stack", sp.stack);
    const { data } = await q;
    body = (<>
      <div className="chips" style={{ marginBottom: 14 }}>{STACKS.map((s) => <Link key={s} className="chip" aria-pressed={(sp.stack ?? "Alle") === s} href={`/app/shield?tab=feed&stack=${s}`}>{s}</Link>)}</div>
      <div className="list">{data?.length ? data.map((c) => (
        <div className="it" key={c.id}><span className="tag">{c.severity ?? "nicht bewertet"}</span><div><div className="t">{c.id} im {c.product}</div><div className="d">{c.summary}<span>{dateShort(c.published_at)}</span></div></div>
          <a className="btn ghost sm" href={`https://nvd.nist.gov/vuln/detail/${encodeURIComponent(c.id)}`}>NVD</a></div>
      )) : <div className="empty"><Icon name="shield-check" /><span>Nichts Neues für {sp.stack}.</span></div>}</div>
    </>);
  } else if (tab === "offen" && allowed) {
    const { data } = await supabase.from("reports").select("id,subject,reason,evidence_url,reporter,created_at,profiles:reporter(display_name,discord_name)").eq("status", "pending").order("created_at", { ascending: false });
    body = <div className="list">{data?.length ? data.map((r) => {
      const who = r.profiles as unknown as { display_name: string | null; discord_name: string | null } | null;
      return (
        <div className="it" key={r.id}><span className="ico"><Icon name="triangle-alert" /></span>
          <div><div className="t">{r.subject}</div><div className="d">{r.reason}<span>von {who ? nameOf(who) : "?"}, {dateShort(r.created_at)}</span>{r.evidence_url && <a className="ul" href={r.evidence_url}>Beleg</a>}</div></div>
          {r.reporter === user!.id ? <span className="small">deine Meldung</span> : <form action={confirmReport}><input type="hidden" name="id" value={r.id} /><button className="btn ghost sm">Bestätigen</button></form>}
        </div>);
    }) : <div className="empty"><Icon name="shield-check" /><span>Keine offenen Meldungen.</span></div>}</div>;
  } else {
    let result: React.ReactNode = null;
    if (sp.q && allowed) {
      const { data } = await supabase.from("reports").select("reason,created_at").eq("status", "confirmed").ilike("subject", sp.q.trim());
      result = data?.length
        ? <div className="result hit"><span className="ico" style={{ background: "var(--rec)", color: "#101512" }}><Icon name="triangle-alert" /></span><div><b>{data.length} bestätigte {data.length === 1 ? "Meldung" : "Meldungen"} zu {sp.q}</b>{data.map((d, i) => <p key={i}>{d.reason} ({dateShort(d.created_at)})</p>)}</div></div>
        : <div className="result clean"><span className="ico g"><Icon name="shield-check" /></span><div><b>Keine bestätigten Meldungen zu {sp.q}</b><p>Im Netzwerk ist nichts bekannt. Prüf trotzdem selbst.</p></div></div>;
    }
    body = allowed ? (<>
      <form className="tools" method="get"><input type="hidden" name="tab" value="check" />
        <div className="search"><Icon name="search" /><input type="search" name="q" defaultValue={sp.q ?? ""} placeholder="Discord-ID oder Minecraft-Name…" aria-label="Person prüfen" spellCheck={false} /></div>
        <button className="btn pri sm">Prüfen</button></form>
      {result}
    </>) : <div className="notice"><Icon name="lock" /><div>Person prüfen und melden ist für verifizierte Administratoren und Moderatoren. Den Sicherheitsfeed kannst du trotzdem lesen.</div></div>;
  }

  return (
    <section>
      <div className="ph"><div><h1>Shield</h1><p className="lead">Eine Meldung gilt erst, wenn ein zweiter Admin sie bestätigt.</p></div>{allowed && <ReportDialog />}</div>
      <div className="tabs" role="tablist">{tabs.map(([k, l]) => <Link key={k} href={`/app/shield?tab=${k}`} role="tab" aria-selected={tab === k} style={{ textDecoration: "none" }}><span style={{ padding: "0 16px", minHeight: 40, display: "inline-flex", alignItems: "center", borderRadius: 999, fontWeight: 600, background: tab === k ? "var(--card)" : "transparent", color: tab === k ? "var(--ink)" : "var(--quiet)", boxShadow: tab === k ? "0 1px 2px rgba(0,0,0,.08),0 0 0 1px var(--line)" : "none" }}>{l}</span></Link>)}</div>
      {body}
    </section>
  );
}
