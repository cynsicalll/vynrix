import Link from "next/link";
import { CATEGORIES, dateShort, getSession, nameOf } from "@/lib/data";
import { toggleAlert, toggleJob } from "@/app/actions";
import { JobDialog } from "@/components/forms";
import { Icon } from "@/components/icons";

export const metadata = { title: "Jobs" };
const TABS = [["biete", "Biete Arbeit"], ["suche", "Suche Arbeit"], ["meine", "Meine Anzeigen"]] as const;

export default async function Jobs({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab ?? "biete";
  const { supabase, user } = await getSession();
  let q = supabase.from("jobs").select("id,owner,kind,title,category,details,active,created_at,profiles:owner(display_name,discord_name)").order("created_at", { ascending: false }).limit(100);
  q = tab === "meine" ? q.eq("owner", user!.id) : q.eq("kind", tab).eq("active", true);
  const [{ data: jobs }, { data: alerts }] = await Promise.all([q, supabase.from("job_alerts").select("category").eq("user_id", user!.id)]);
  const on = new Set((alerts ?? []).map((a) => a.category));
  return (
    <section>
      <div className="ph"><div><h1>Jobs</h1><p className="lead">Suche und Biete im Netzwerk. Wer schreiben will, meldet sich per Discord.</p></div><JobDialog categories={CATEGORIES} /></div>
      <div className="tabs" role="tablist">{TABS.map(([k, l]) => <Link key={k} href={`/app/jobs?tab=${k}`} role="tab" aria-selected={tab === k} style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }} className="tabbtn"><span style={{ padding: "0 16px", minHeight: 40, display: "inline-flex", alignItems: "center", borderRadius: 999, fontWeight: 600, background: tab === k ? "var(--card)" : "transparent", color: tab === k ? "var(--ink)" : "var(--quiet)", boxShadow: tab === k ? "0 1px 2px rgba(0,0,0,.08),0 0 0 1px var(--line)" : "none" }}>{l}</span></Link>)}</div>
      <div className="list">
        {jobs?.length ? jobs.map((j) => {
          const owner = j.profiles as unknown as { display_name: string | null; discord_name: string | null } | null;
          return (
            <div className="it" key={j.id}><span className="ico"><Icon name="briefcase" /></span>
              <div><div className="t">{j.title}</div><div className="d"><span className="tag">{j.category}</span>{owner ? nameOf(owner) : ""}{j.details ? `, ${j.details}` : ""}<span>{dateShort(j.created_at)}</span></div></div>
              {j.owner === user!.id
                ? <form action={toggleJob}><input type="hidden" name="id" value={j.id} /><input type="hidden" name="active" value={j.active ? "0" : "1"} />
                    <button className={`sw${j.active ? " on" : ""}`} role="switch" aria-checked={j.active} aria-label={j.active ? "Anzeige pausieren" : "Anzeige aktivieren"} /></form>
                : owner?.discord_name ? <span className="small">@{owner.discord_name}</span> : <span />}
            </div>
          );
        }) : <div className="empty"><Icon name="briefcase" /><span>{tab === "meine" ? "Du hast noch keine Anzeige." : "Noch keine Anzeigen hier. Mach die erste."}</span></div>}
      </div>
      <div className="box" style={{ marginTop: 28 }}><h3>Job-Alerts</h3>
        <p className="small" style={{ marginBottom: 14 }}>Bekommst du in der Übersicht, sobald in diesen Kategorien etwas Neues kommt. Bot-DMs folgen, wenn der Bot angebunden ist.</p>
        <div className="chips">{CATEGORIES.map((c) => (
          <form action={toggleAlert} key={c}><input type="hidden" name="category" value={c} /><input type="hidden" name="on" value={on.has(c) ? "0" : "1"} />
            <button className="chip" aria-pressed={on.has(c)}>{on.has(c) && <Icon name="bell" />}{c}</button></form>
        ))}</div>
      </div>
    </section>
  );
}
