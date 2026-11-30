import { compact, getSession, monthYear, nameOf } from "@/lib/data";
import { togglePass } from "@/app/actions";
import { ProfileForm, StoryDialog } from "@/components/forms";
import { Brand } from "@/components/icons";
import { Pass } from "@/components/pass";
import { Tilt } from "@/components/tilt";

export const metadata = { title: "Mein Pass" };
const PLATFORMS = [["tiktok", "TikTok"], ["youtube", "YouTube"], ["twitch", "Twitch"], ["instagram", "Instagram"]];

export default async function MyPass() {
  const { supabase, user, profile } = await getSession();
  const me = profile!;
  const { data: linked } = await supabase.from("linked_accounts").select("*").eq("user_id", user!.id);
  const d = { name: nameOf(me), handle: me.discord_name ?? "", role: me.roles[0] ?? "Mitglied", no: String(me.member_no ?? 0).padStart(4, "0"), since: monthYear(me.verified_at),
    plats: Object.fromEntries((linked ?? []).filter((l) => l.show_on_pass).map((l) => [l.platform, l.followers])) };
  return (
    <section>
      <div className="ph"><div><h1>Mein Pass</h1><p className="lead">Das sehen andere Mitglieder. Du entscheidest, was draufsteht.</p></div></div>
      <div className="pass-stage">
        <Tilt><Pass d={d} /></Tilt>
        <div style={{ display: "grid", gap: 20 }}>
          <div className="box"><h3>Plattformen</h3>
            {PLATFORMS.map(([k, n]) => { const l = linked?.find((x) => x.platform === k); return (
              <div className="toggle-row" key={k}><Brand name={k} /><div><div style={{ fontWeight: 600 }}>{n}</div><div className="small">{l ? `${compact(l.followers)} Follower` : "nicht verbunden"}</div></div>
                {l ? <form action={togglePass} style={{ marginLeft: "auto" }}><input type="hidden" name="platform" value={k} /><input type="hidden" name="on" value={l.show_on_pass ? "0" : "1"} />
                    <button className={`sw${l.show_on_pass ? " on" : ""}`} role="switch" aria-checked={l.show_on_pass} aria-label={`${n} auf dem Pass zeigen`} /></form>
                  : <span className="tag soon" style={{ marginLeft: "auto" }}>Verbinden kommt bald</span>}
              </div>); })}
          </div>
          <div className="box"><h3>Profil</h3><div style={{ marginTop: 14 }}><ProfileForm name={nameOf(me)} niche={me.niche ?? ""} wants={me.wants ?? ""} /></div></div>
          <div><StoryDialog d={d} /></div>
        </div>
      </div>
    </section>
  );
}
