import { getSession } from "@/lib/data";
import { joinRoom } from "@/app/actions";
import { Icon } from "@/components/icons";
import Link from "next/link";

export const metadata = { title: "Räume" };

export default async function Raeume() {
  const { supabase, user } = await getSession();
  const [{ data: rooms }, { data: mine }] = await Promise.all([
    supabase.from("rooms").select("*").order("sort"),
    supabase.from("room_members").select("room_id,status").eq("user_id", user!.id),
  ]);
  const st = (id: string) => mine?.find((m) => m.room_id === id)?.status;
  return (
    <section>
      <div className="ph"><div><h1>Räume</h1><p className="lead">Private Bereiche auf Discord. Manche sind offen, andere prüft ein Admin.</p></div></div>
      <div className="rooms">
        {(rooms ?? []).map((r) => {
          const s = st(r.id);
          return (
            <div className="room" key={r.id}>
              <div className="top"><span className={`ico${s === "joined" ? " g" : ""}`}><Icon name={s === "joined" ? "lock-open" : "lock"} /></span>
                {s === "joined" ? <span className="tag ok">drin</span> : s === "requested" ? <span className="tag live">angefragt</span> : r.access === "tier" ? <span className="tag">gesperrt</span> : null}</div>
              <h3>{r.name}</h3><p>{r.description}</p>
              <div className="act">
                {s === "joined" ? (r.discord_url ? <a className="btn ghost sm" href={r.discord_url}>Auf Discord öffnen</a> : <span className="small">Kanal auf dem VYNRIX-Discord</span>)
                  : s === "requested" ? <span className="small">Ein Admin schaut drauf.</span>
                  : r.access === "tier" ? <Link className="btn ghost sm" href="/app/pass">{r.requirement ?? "Account verbinden"}</Link>
                  : <form action={joinRoom}><input type="hidden" name="room" value={r.id} /><input type="hidden" name="mode" value={r.access === "open" ? "join" : "request"} />
                      <button className="btn ghost sm">{r.access === "open" ? "Beitreten" : "Zugang anfragen"}</button></form>}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
