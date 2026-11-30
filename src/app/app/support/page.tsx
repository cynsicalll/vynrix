import { dateShort, getSession } from "@/lib/data";
import { TicketDialog } from "@/components/forms";
import { Icon } from "@/components/icons";

export const metadata = { title: "Support" };

export default async function Support() {
  const { supabase, user } = await getSession();
  const { data: tickets } = await supabase.from("tickets").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
  return (
    <section>
      <div className="ph"><div><h1>Support</h1><p className="lead">Wähl, wer sich drum kümmern soll.</p></div></div>
      <div className="g2" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="box"><span className="ico g"><Icon name="users" /></span><h3 style={{ marginTop: 14 }}>Staff</h3><p className="small" style={{ margin: "6px 0 16px", fontSize: 15 }}>Allgemeine Fragen und Hilfe vom Team.</p><TicketDialog target="staff" label="Staff kontaktieren" /></div>
        <div className="box"><span className="ico" style={{ background: "var(--lilac)", color: "#101512" }}><Icon name="lock" /></span><h3 style={{ marginTop: 14 }}>Management</h3><p className="small" style={{ margin: "6px 0 16px", fontSize: 15 }}>Vertrauliches, nur die Admins sehen es.</p><TicketDialog target="management" label="Management kontaktieren" /></div>
      </div>
      <div className="box" style={{ marginTop: 24 }}><h3>Deine Tickets</h3>
        {tickets?.length ? <div className="list">{tickets.map((t) => (
          <div className="it" key={t.id}><span className="ico"><Icon name="life-buoy" /></span><div><div className="t">{t.body.slice(0, 80)}</div><div className="d">an {t.target === "staff" ? "Staff" : "Management"}, {dateShort(t.created_at)}</div></div><span className={`tag ${t.status === "offen" ? "live" : "ok"}`}>{t.status}</span></div>
        ))}</div> : <p className="small" style={{ fontSize: 15 }}>Noch keine Tickets.</p>}
      </div>
    </section>
  );
}
