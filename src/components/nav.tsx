"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Mark } from "./icons";

export function Nav({ loggedIn }: { loggedIn: boolean }) {
  const path = usePathname();
  const inApp = path.startsWith("/app");
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 80);
    addEventListener("scroll", on, { passive: true }); on();
    return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => { document.body.classList.toggle("app-on", inApp); }, [inApp]);
  return (
    <header className={`nav${scrolled ? " scrolled" : ""}`}>
      <Link className="word" href="/" aria-label="VYNRIX Startseite"><Mark />VYNRIX</Link>
      <nav aria-label="Hauptnavigation">
        {!inApp && <>
          <a className="l ul" href="/#so-kommst-du-rein">So kommst du rein</a>
          <a className="l ul" href="/#was-drin-ist">Was drin ist</a>
          <a className="l ul" href="/#shield">Shield</a>
        </>}
        {inApp || loggedIn ? (
          <form action="/auth/signout" method="post" style={{ display: "contents" }}>
            {!inApp && <Link className="l ul" href="/app">Zum Mitgliederbereich</Link>}
            <button className="l ul" style={{ background: "none", border: 0, font: "inherit", color: "inherit", cursor: "pointer", fontWeight: 500 }}>Abmelden</button>
          </form>
        ) : (
          <Link className="l ul" href="/aufnahme?login=1">Einloggen</Link>
        )}
        {!inApp && !loggedIn && <Link className="btn pri sm" href="/aufnahme">Aufnahme beantragen</Link>}
      </nav>
    </header>
  );
}
