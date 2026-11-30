import Link from "next/link";
import { Brand, Icon } from "@/components/icons";
import { Lanyard } from "@/components/lanyard";
import { Stories } from "@/components/stories";

const SAMPLE = { name: "Mara Vogt", handle: "mara.vogt", role: "Creator", no: "0007", since: "Dez. 2026", plats: { tiktok: 120000, youtube: 48000 } };

const PEOPLE = [
  { n: "Jonas Keller", c: "#B6A6FF", p: "youtube", v: "210k" },
  { n: "Lea Hoffmann", c: "#34D870", p: "tiktok", v: "640k" },
  { n: "Tim Brandt", c: "#FFC48A", r: "Administrator" },
  { n: "Selin Aydın", c: "#7FE8FF", r: "Moderator" },
];

export default function Home() {
  return (
    <main>
      <section className="wall hero" aria-labelledby="h1">
        <div className="copy">
          <h1 id="h1">Wo Creator sich treffen, wenn die Kamera aus ist.</h1>
          <p className="sub">VYNRIX ist ein privates Netzwerk für Creator und die Leute hinter ihren Communities. Jedes Mitglied ist verifiziert.</p>
          <p className="fact"><Icon name="badge-check" /> Aufnahme nur per Empfehlung eines Mitglieds.</p>
          <div className="ctas">
            <Link className="btn pri" href="/aufnahme">Aufnahme beantragen</Link>
            <Link className="btn sec" href="/aufnahme?login=1">Ich hab eine Einladung</Link>
          </div>
        </div>
        <Lanyard d={SAMPLE} label="Backstage-Pass zum Anfassen, Beispielkarte. Mit den Pfeiltasten anstoßen." />
      </section>

      <section className="sec" id="so-kommst-du-rein" aria-labelledby="how-h">
        <div className="wrap">
          <div className="how-head">
            <h2 id="how-h">So kommst du rein</h2>
            <p className="lead">Niemand registriert sich einfach. Ein Mitglied steht für dich ein, ein Admin schaut drauf, dann bekommst du deinen Pass.</p>
          </div>
          <Stories />
          <p style={{ marginTop: 36 }}>Niemanden, der dich empfiehlt? <Link className="ul" style={{ fontWeight: 600 }} href="/aufnahme">Bewirb dich selbst</Link>, dann suchen wir ein Mitglied, das dich bestätigt.</p>
        </div>
      </section>

      <section className="sec" id="was-drin-ist" style={{ paddingTop: 0 }} aria-labelledby="in-h">
        <div className="wrap">
          <h2 id="in-h" style={{ maxWidth: "14ch" }}>Was dich backstage erwartet</h2>
          <div className="bento">
            <Link className="tile t-rooms" href="/app/raeume"><h3>Räume nur für deine Leute</h3>
              <p>Private Bereiche für alle, die denselben Job machen. Zum Start für Server-Owner: Lücken, Bugs, Duper, Raider.</p>
              <div className="chan"><div className="cat">Private Räume</div>
                <div className="on"><Icon name="hash" /> minecraft-administration <span className="r tag ok">drin</span></div>
                <div><Icon name="hash" /> security-feed <span className="r tag ok">drin</span></div>
                <div><Icon name="lock" /> twitch-streamer <span className="r tag">Twitch fehlt</span></div>
                <div><Icon name="lock" /> developer <span className="r tag">angefragt</span></div></div></Link>
            <Link className="tile t-jobs" href="/app/jobs"><h3>Jobs, Suche und Biete</h3>
              <p>Editor, Clipper, Mod, Dev. Abonnier eine Kategorie und der Bot schreibt dir.</p>
              <div className="mini-job"><span className="ico g"><Icon name="briefcase" /></span><div><div style={{ fontWeight: 600 }}>Editor für 3 Shorts pro Woche</div><div className="small">bezahlt, remote</div></div><span className="sw" style={{ marginLeft: "auto" }} aria-hidden="true" /></div></Link>
            <Link className="tile t-dir" href="/app/verzeichnis"><h3>Verzeichnis</h3>
              <p>Reichweite kommt aus verbundenen Accounts, nicht aus Selbstauskunft.</p>
              <div className="people">{PEOPLE.map((x) => (
                <div className="person" key={x.n}><span className="av" style={{ background: x.c }}>{x.n[0]}</span><div><div className="t">{x.n}</div>
                  <div className="d">{x.p ? <><Brand name={x.p} />{x.v}</> : x.r}</div></div></div>))}</div>
              <p className="sample">Beispieldaten</p></Link>
            <div className="tile t-spot"><span className="tag soon" style={{ alignSelf: "start" }}>bald</span><h3>Spotlight</h3><p>Dein neuer Clip, direkt vor anderen Creatorn.</p>
              <div className="vid"><span className="cap">Neuer Upload von @lea.hoffmann</span><span className="bar" /></div></div>
            <Link className="tile t-supp" href="/app/support"><h3>Support, wie du ihn brauchst</h3>
              <div className="two"><div><b>Staff</b><span>Allgemeine Fragen ans Team</span></div><div><b>Management</b><span>Vertrauliches, nur die Admins</span></div></div></Link>
          </div>
        </div>
      </section>

      <section className="sec dark" id="shield" aria-labelledby="sh-h">
        <div className="wrap shield-grid">
          <div>
            <h2 id="sh-h">Admins warnen sich gegenseitig.</h2>
            <p className="lead" style={{ marginTop: 20 }}>Wer einen großen Server betreibt, hat dieselben Probleme wie alle anderen: Raider, Duper, neue Lücken. Im Shield teilt ihr, was ihr wisst, bevor es beim Nächsten passiert.</p>
            <ul className="ticks">
              <li><Icon name="check" /><span>Sicherheitsfeed mit neuen CVEs für Minecraft, Java, Discord, PHP, Linux und Windows</span></li>
              <li><Icon name="check" /><span>Personen melden, nur mit Beleg und erst gültig nach Bestätigung durch einen zweiten Admin</span></li>
              <li><Icon name="check" /><span>Vor dem Einstellen eines Mods kurz prüfen, ob die Person schon aufgefallen ist</span></li>
              <li><Icon name="check" /><span>Wer gemeldet wird, kann widersprechen</span></li>
            </ul>
          </div>
          <div>
            <div className="feed">
              <div className="feed-h"><span className="live"><i />Sicherheitsfeed</span><span className="small" style={{ color: "#B7C1BB" }}>30. Nov. 2026</span></div>
              <div className="fi"><span className="sev tag">nicht bewertet</span><b>CVE-2026-99947 im Linux-Kernel</b><span>i2c/ACPI: Referenz-Leck in i2c_acpi_new_device_by_fwnode()</span></div>
              <div className="fi"><span className="sev tag">nicht bewertet</span><b>CVE-2026-99943 im Linux-Kernel</b><span>Neu von der NVD veröffentlicht</span></div>
              <div className="fi"><span className="sev tag live">Meldung</span><b>Raider-Gruppe auf zwei Minecraft-Servern</b><span>Bestätigt von einem zweiten Admin. Beispiel.</span></div>
            </div>
            <p className="small" style={{ color: "#B7C1BB", marginTop: 12 }}>Die beiden CVEs kommen aus dem Feed des VYNRIX-Bots.</p>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="who-h">
        <div className="wrap">
          <h2 id="who-h">Für wen das hier ist</h2>
          <div className="who">
            <div className="who-row"><div className="txt"><h3>Creator</h3><p>Du machst Content auf TikTok, YouTube, Twitch oder Instagram und suchst Leute fürs Team, Kollabs oder einfach andere, die verstehen, wie das läuft.</p></div>
              <div className="frag"><div className="row"><Brand name="tiktok" /><span><b>Stufe 3</b> <span className="small">ab 500k</span></span><span className="m tag ok">verifiziert</span></div>
                <div className="row"><Icon name="briefcase" /><span>Clipper gesucht, 2 Clips pro Tag</span><span className="m tag">Job</span></div></div></div>
            <div className="who-row"><div className="txt"><h3>Community-Betreiber</h3><p>Owner, Admins und Mods von großen Discord- und Minecraft-Servern. Ihr bekommt den Shield und Räume, in denen ihr offen über Probleme reden könnt.</p></div>
              <div className="frag"><div className="row"><Icon name="shield-check" /><span>raidking geprüft</span><span className="m tag live">1 Meldung</span></div>
                <div className="row"><Icon name="hash" /><span>minecraft-administration</span><span className="m tag ok">drin</span></div></div></div>
            <div className="who-row"><div className="txt"><h3>Developer</h3><p>Du baust Bots, Plugins oder Tools für Creator und Communities. Hier sitzen die Leute, die genau das brauchen.</p></div>
              <div className="frag"><div className="row"><Brand name="discord" /><span>Bot für Ticket-System gesucht</span><span className="m tag">Job</span></div>
                <div className="row"><Icon name="user-plus" /><span>Niklas hat sich gemeldet</span><span className="m small">gerade eben</span></div></div></div>
          </div>
        </div>
      </section>

      <section className="sec" id="regeln" style={{ paddingTop: 0 }} aria-labelledby="rules-h">
        <div className="wrap">
          <h2 id="rules-h" style={{ marginBottom: 32, maxWidth: "16ch" }}>Was backstage passiert, bleibt backstage.</h2>
          <div className="pin"><span className="dc-av" style={{ background: "#34D870", color: "#101512", width: 48, height: 48 }}>V</span>
            <div><div className="pin-note"><Icon name="pin" /> Angepinnt in #information</div>
              <div className="who-l">VYNRIX <span className="dc-app">APP</span><span className="small">Die vier Regeln, die jedes Mitglied annimmt</span></div>
              <ol>
                <li>Begegnet euch mit Respekt. Wenn das Management eingreift, folgt seiner Anweisung.</li>
                <li>Der Server und alles, was der Bot teilt, ist nur für verifizierte Mitglieder.</li>
                <li>Nichts nach außen weitergeben, kopieren, zitieren oder screenshotten. Das gilt für Mitglieder, Gespräche, Vorschläge, Tickets und Benachrichtigungen.</li>
                <li>Sensible Themen gehören in die privaten Kanäle.</li>
              </ol></div></div>
          <div className="clip-t" style={{ marginTop: 56 }}><div><span className="tag soon">kommt später</span><h3 style={{ margin: "12px 0 8px" }}>Clip-Markt</h3>
            <p className="small" style={{ fontSize: 16 }}>Creator starten Clipping-Kampagnen, Clipper werden pro 1.000 Views bezahlt. Mit <a className="ul" href="https://clipvault.live/">ClipVault</a> als Werkzeug, das Streams automatisch schneidet.</p></div></div>
        </div>
      </section>

      <section className="wall end" aria-labelledby="end-h">
        <div className="wrap"><div><h2 id="end-h">Kennst du schon jemanden drinnen?</h2>
          <p style={{ fontSize: 18, fontWeight: 500, marginTop: 18, maxWidth: "30em" }}>Frag nach einer Empfehlung. Sonst bewirb dich selbst, das dauert etwa drei Minuten.</p></div>
          <Link className="btn pri" href="/aufnahme">Aufnahme beantragen</Link></div>
      </section>
    </main>
  );
}
