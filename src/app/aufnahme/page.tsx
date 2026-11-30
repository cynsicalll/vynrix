import Link from "next/link";
import { getSession, nameOf } from "@/lib/data";
import { signInWithDiscord } from "@/app/actions";
import { ApplyForm } from "@/components/apply-form";
import { Brand, Icon } from "@/components/icons";
import { Pass } from "@/components/pass";

export const metadata = { title: "Aufnahme beantragen" };

export default async function Aufnahme({ searchParams }: { searchParams: Promise<{ error?: string; login?: string }> }) {
  const sp = await searchParams;
  const { supabase, user, profile } = await getSession();

  if (!user || !profile) {
    return (
      <main className="form">
        <h1>{sp.login ? "Einloggen" : "Aufnahme beantragen"}</h1>
        <p className="lead" style={{ marginTop: 14 }}>VYNRIX läuft über Discord. Logg dich mit deinem Discord-Account ein, damit wir wissen, wer du bist. Wir lesen nur Name, ID und Profilbild.</p>
        {sp.error && <div className="notice warn" role="alert" style={{ marginTop: 20 }}><Icon name="triangle-alert" />Login hat nicht geklappt. Versuch es nochmal.</div>}
        <form action={signInWithDiscord} style={{ marginTop: 28 }}>
          <input type="hidden" name="next" value={sp.login ? "/app" : "/aufnahme"} />
          <button className="btn discord-btn"><Brand name="discord" color="#fff" /> Mit Discord einloggen</button>
        </form>
      </main>
    );
  }

  if (profile.status === "verified") {
    return (
      <main className="form"><h1>Du bist schon drin</h1>
        <p className="lead" style={{ marginTop: 14 }}>Dein Pass wartet im Mitgliederbereich.</p>
        <Link className="btn pri" href="/app" style={{ marginTop: 24 }}>Zum Mitgliederbereich</Link></main>
    );
  }

  const { data: apps } = await supabase.from("applications").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1);
  const last = apps?.[0];
  const name = nameOf(profile);

  if (last?.status === "pending") {
    return (
      <main className="form" style={{ maxWidth: 820 }}>
        <h1>Dein Antrag ist da</h1>
        <div className="status-wrap">
          <ol className="tl">
            <li className="done"><span className="b"><Icon name="check" /></span><div><b>Antrag gesendet</b><p>{new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeStyle: "short" }).format(new Date(last.created_at))}</p></div></li>
            <li className="now"><span className="b" /><div><b>In Prüfung</b><p>{last.ref_name ? `@${last.ref_name} wird gebeten, deine Empfehlung zu bestätigen. Danach schaut ein Admin drauf.` : "Wir suchen ein Mitglied, das dich bestätigt. Danach schaut ein Admin drauf."}</p></div></li>
            <li><span className="b" /><div><b>Entscheidung</b><p>Wenn es passt, bist du drin und bekommst deinen Pass. Schau einfach wieder hier vorbei.</p></div></li>
          </ol>
          <div style={{ paddingTop: 30 }}><Pass w={240} d={{ name, handle: profile.discord_name ?? "neu", role: last.roles[0] ?? "Creator", no: "----", since: "bald", plats: {}, pending: true }} /></div>
        </div>
      </main>
    );
  }

  return (
    <main className="form">
      <h1>Aufnahme beantragen</h1>
      <p className="lead" style={{ marginTop: 14 }}>Etwa drei Minuten. Ein Admin prüft jeden Antrag.</p>
      {last?.status === "rejected" && <div className="notice warn" style={{ marginTop: 20 }}><Icon name="triangle-alert" /><div>Dein letzter Antrag wurde abgelehnt{last.note ? `: „${last.note}“` : "."} Du kannst es nochmal versuchen.</div></div>}
      <ApplyForm name={name} />
    </main>
  );
}
