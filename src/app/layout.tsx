import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";
import { Nav } from "@/components/nav";
import { getSession } from "@/lib/data";
import { Mark } from "@/components/icons";
import Link from "next/link";

export const metadata: Metadata = {
  title: { default: "VYNRIX Backstage", template: "%s · VYNRIX" },
  description: "Privates Netzwerk für Creator und die Leute hinter ihren Communities. Nur auf Einladung, jedes Mitglied verifiziert.",
  openGraph: { title: "VYNRIX Backstage", description: "Wo Creator sich treffen, wenn die Kamera aus ist.", locale: "de_DE", type: "website" },
};
export const viewport: Viewport = { themeColor: "#34D870", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { user } = await getSession();
  return (
    <html lang="de" className={GeistSans.variable}>
      <body>
        <Nav loggedIn={!!user} />
        {children}
        <footer>
          <div className="fb"><Link className="word" href="/" style={{ color: "var(--ink)" }}><Mark />VYNRIX</Link>
            <p className="small" style={{ marginTop: 14, maxWidth: "30em" }}>Privates Netzwerk für Creator und die Leute hinter ihren Communities. Impressum und Datenschutzerklärung werden vor dem offiziellen Launch ergänzt.</p></div>
          <nav aria-label="Netzwerk"><b>Netzwerk</b><Link href="/aufnahme">Aufnahme beantragen</Link><Link href="/app">Mitgliederbereich</Link><a href="/#shield">Shield</a></nav>
          <nav aria-label="Rechtliches"><b>Rechtliches</b><Link href="/impressum">Impressum</Link><Link href="/datenschutz">Datenschutz</Link><a href="/#regeln">Regeln</a></nav>
        </footer>
      </body>
    </html>
  );
}
