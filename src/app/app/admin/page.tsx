import { redirect } from "next/navigation";
import { dateShort, getSession, nameOf, rankAtLeast } from "@/lib/data";
import { decideApplication, decideRoom } from "@/app/actions";
import { Icon } from "@/components/icons";

export const metadata = { title: "Admin" };

export default async function Admin() {
  const { supabase, profile } = await getSession();
  if (!rankAtLeast(profile, "staff")) redirect("/app");
  const canDecide = rankAtLeast(profile, "admin");
  const [{ data: apps }, { data: reqs }, { data: tickets }] = await Promise.all([
    supabase.from("applications").select("*,profiles:user_id(display_name,discord_name,discord_id)").eq("status", "pending").order("created_at"),
    supabase.from("room_members").select("room_id,user_id,created_at,rooms(name),profiles:user_id(display_name,discord_name)").eq("status", "requested"),
    supabase.from("tickets").select("*,profiles:user_id(display_name,discord_name)").eq("status", "offen").order("created_at"),
  ]);
  type P = { display_name: string | null; discord_name: string | null; discord_id?: string | null };
  return (
    <section>
      <div className="ph"><div><h1>Admin</h1><p className="lead">Anträge, Raum-Anfragen und offene Tickets. Jede Entscheidung landet im Audit-Log.</p></div></div>
      <div className="box"><h3>Anträge ({apps?.length ?? 0})</h3>
        {apps?.length ? <div className="list">{apps.map((a) => { const p = a.profiles as unknown as P; return (
          <div key={a.id} style={{ padding: "16px 0", borderTop: "1px solid var(--line)" }}>
            <div className="t" style={{ fontWeight: 600 }}>{nameOf(p)} <span className="small">@{p.discord_name}, ID {p.discord_id}</span></div>
            <div className="d small" style={{ margin: "4px 0 8px" }}>{a.roles.join(", ")}. Empfohlen von: {a.ref_name ? `@${a.ref_name}` : "niemandem"}. {dateShort(a.created_at)}</div>
            {a.about && <p style={{ fontSize: 15 }}><b>Arbeitet an:</b> {a.about}</p>}
            {a.how && <p style={{ fontSize: 15 }}><b>Woher:</b> {a.how}</p>}
            {canDecide ? <form action={decideApplication} style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
              <input type="hidden" name="id" value={a.id} />
              <input type="text" name="note" placeholder="Notiz, z. B. „Passt.“" aria-label="Notiz" style={{ maxWidth: 280 }} maxLength={500} />
              <button className="btn pri sm" name="approve" value="1">Annehmen</button>
              <button className="btn ghost sm" name="approve" value="0">Ablehnen</button>
            </form> : <p className="small">Entscheiden können nur Admins.</p>}
          </div>); })}</div> : <p className="small" style={{ fontSize: 15 }}>Keine offenen Anträge.</p>}
      </div>
      <div className="box" style={{ marginTop: 24 }}><h3>Raum-Anfragen</h3>
        {reqs?.length ? <div className="list">{reqs.map((r) => { const p = r.profiles as unknown as P; const room = r.rooms as unknown as { name: string }; return (
          <div className="it" key={r.room_id + r.user_id}><span className="ico"><Icon name="lock" /></span><div><div className="t">{nameOf(p)}</div><div className="d">möchte in {room?.name}, {dateShort(r.created_at)}</div></div>
            <form action={decideRoom} style={{ display: "flex", gap: 6 }}><input type="hidden" name="room" value={r.room_id} /><input type="hidden" name="user" value={r.user_id} />
              <button className="btn pri sm" name="approve" value="1">Rein</button><button className="btn ghost sm" name="approve" value="0">Nein</button></form></div>); })}</div>
          : <p className="small" style={{ fontSize: 15 }}>Keine offenen Anfragen.</p>}
      </div>
      <div className="box" style={{ marginTop: 24 }}><h3>Offene Tickets</h3>
        {tickets?.length ? <div className="list">{tickets.map((t) => { const p = t.profiles as unknown as P; return (
          <div className="it" key={t.id}><span className="ico"><Icon name="life-buoy" /></span><div><div className="t">{t.body}</div><div className="d">{nameOf(p)} (@{p.discord_name}) an {t.target}, {dateShort(t.created_at)}</div></div><span className="tag live">offen</span></div>); })}</div>
          : <p className="small" style={{ fontSize: 15 }}>Keine offenen Tickets.</p>}
      </div>
    </section>
  );
}
