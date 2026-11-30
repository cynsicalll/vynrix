"use client";
import { useState } from "react";
import { Brand, Icon } from "./icons";

export type Person = { id: string; name: string; roles: string[]; niche: string | null; wants: string | null; color: string; plats: { platform: string; followers: string }[] };

export function People({ people }: { people: Person[] }) {
  const [q, setQ] = useState(""), [rf, setRf] = useState("Alle");
  const list = people.filter((p) => (rf === "Alle" || p.roles.includes(rf)) && (!q || [p.name, p.niche, p.wants, ...p.roles].join(" ").toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <div className="tools">
        <div className="search"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, Nische oder Skill…" aria-label="Mitglieder suchen" /></div>
        <div className="chips">{["Alle", "Creator", "Administrator", "Moderator", "Developer"].map((r) => <button key={r} className="chip" aria-pressed={rf === r} onClick={() => setRf(r)}>{r}</button>)}</div>
      </div>
      <div className="list">
        {list.length ? list.map((p) => (
          <div className="it" key={p.id}><span className="av" style={{ background: p.color }}>{p.name[0]?.toUpperCase()}</span>
            <div><div className="t">{p.name}</div><div className="d">{p.roles.join(", ")}{p.plats.map((x) => <span key={x.platform} style={{ display: "inline-flex", gap: 4, alignItems: "center" }}><Brand name={x.platform} />{x.followers}</span>)}{p.niche && <span>{p.niche}</span>}</div></div>
            {p.wants ? <span className="tag">{p.wants}</span> : <span />}</div>
        )) : <div className="empty"><Icon name="search" /><span>{people.length ? `Niemand passt zu „${q}“.` : "Noch keine anderen Mitglieder. Empfiehl jemanden!"}</span>{q && <button className="btn ghost sm" onClick={() => setQ("")}>Suche zurücksetzen</button>}</div>}
      </div>
    </>
  );
}
