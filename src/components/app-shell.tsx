"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

export type CmdItem = { t: string; k: string; h: string; i: string };
const NAV = [
  ["/app", "house", "Übersicht", "Übersicht"], ["/app/verzeichnis", "users", "Verzeichnis", "Leute"], ["/app/raeume", "lock", "Räume", ""],
  ["/app/jobs", "briefcase", "Jobs", "Jobs"], ["/app/shield", "shield", "Shield", "Shield"], ["/app/pass", "id-card", "Mein Pass", "Pass"],
  ["/app/support", "life-buoy", "Support", ""],
];

export function AppShell({ me, color, mono, staff, index, children }: { me: string; color: string; mono: string; staff: boolean; index: CmdItem[]; children: React.ReactNode }) {
  const path = usePathname(), router = useRouter();
  const dlg = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState(""), [sel, setSel] = useState(0), [mac, setMac] = useState(false);
  const nav = staff ? [...NAV, ["/app/admin", "shield-check", "Admin", ""]] : NAV;
  const cur = (h: string) => (h === "/app" ? path === "/app" : path.startsWith(h));
  const res = index.filter((x) => !q || x.t.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
  const open = () => { setQ(""); setSel(0); dlg.current?.showModal(); };
  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.userAgent));
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, []);
  const go = (h: string) => { dlg.current?.close(); router.push(h); };
  return (
    <div className="app">
      <nav className="rail" aria-label="Mitgliederbereich">
        <button className="cmdk" onClick={open}><Icon name="search" /> Suchen <kbd>{mac ? "⌘K" : "Strg K"}</kbd></button>
        {nav.map(([h, i, l]) => <Link key={h} href={h} aria-current={cur(h) ? "page" : undefined}><Icon name={i} /> {l}<i className="dot" /></Link>)}
        <div className="me-box"><span className="av" style={{ background: color }}>{mono}</span><div><div style={{ fontWeight: 600 }}>{me}</div><div className="s">verifiziert</div></div></div>
      </nav>
      <nav className="tabbar" aria-label="Mitgliederbereich">
        {NAV.filter((n) => n[3]).map(([h, i, , s]) => <Link key={h} href={h} aria-current={cur(h) ? "page" : undefined}><Icon name={i} />{s}</Link>)}
      </nav>
      <div className="work">{children}</div>
      <dialog ref={dlg} aria-label="Suchen" onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}>
        <div className="cmd-in"><Icon name="search" /><input autoFocus value={q} placeholder="Mitglieder, Räume, Jobs…" aria-label="Suchbegriff"
          onChange={(e) => { setQ(e.target.value); setSel(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => (s + 1) % Math.max(res.length, 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => (s - 1 + res.length) % Math.max(res.length, 1)); }
            if (e.key === "Enter" && res[sel]) go(res[sel].h);
          }} /></div>
        <div className="cmd-res" role="listbox">
          {res.length ? res.map((x, i) => (
            <a key={x.k + x.t + i} href={x.h} role="option" aria-selected={i === sel} onClick={(e) => { e.preventDefault(); go(x.h); }}>
              <Icon name={x.i} /><span>{x.t}</span><span className="k">{x.k}</span></a>
          )) : <div className="empty">Nichts gefunden für „{q}“.</div>}
        </div>
      </dialog>
    </div>
  );
}
