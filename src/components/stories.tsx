"use client";
import { useState } from "react";
import { Brand, Icon } from "./icons";
import { Pass } from "./pass";

const STEPS = [
  ["Empfehlung", "Ein Mitglied schlägt dich vor, mit deiner Discord-ID und woher ihr euch kennt."],
  ["Prüfung", "Admins schauen sich das in einem privaten Thread an und entscheiden mit einer kurzen Notiz."],
  ["Accounts verbinden", "TikTok, YouTube, Twitch oder Instagram verbinden. Damit ist klar: Die Accounts gehören wirklich dir."],
  ["Pass bekommen", "Einladungslink, eigener Backstage-Pass und Zugang zu den Räumen, die zu dir passen."],
];

export function Stories() {
  const [i, setI] = useState(0);
  const go = (n: number) => setI((n + 4) % 4);
  return (
    <div className="stories">
      <ol className="steps">
        {STEPS.map(([h, p], k) => (
          <li key={h}><button aria-current={k === i ? "step" : undefined} onClick={() => setI(k)}>
            <span className="n">{k + 1}</span><span><h3>{h}</h3><p>{p}</p></span></button></li>
        ))}
      </ol>
      <div className="phone" aria-live="polite">
        <div className="screen" onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}>
          <div className="bars">{[0, 1, 2, 3].map((k) => <i key={k} className={k <= i ? "done" : ""}><b /></i>)}</div>
          <button className="tapzone l" aria-label="Vorheriger Schritt" onClick={() => go(i - 1)} />
          <button className="tapzone r" aria-label="Nächster Schritt" onClick={() => go(i + 1)} />
          <div className={`slide${i === 0 ? "" : " out"}`}>
            <div className="dc-head"><Icon name="hash" /> invite-new-members</div>
            <div className="dc-card"><b>Mitglied empfehlen</b>
              <div className="dc-field">Discord-ID oder Name<div className="dc-input">lea.hoffmann</div></div>
              <div className="dc-field">Woher kennt ihr euch?<div className="dc-input">Kollab im Sommer, sie macht Sketche auf TikTok</div></div>
              <span className="dc-btn">Empfehlung senden</span></div>
          </div>
          <div className={`slide${i === 1 ? "" : " out"}`}>
            <div className="dc-head"><Icon name="hash" /> member-log</div>
            <div className="dc-msg"><span className="dc-av" style={{ background: "#34D870", color: "#101512" }}>V</span><div>
              <div className="dc-name">VYNRIX <span className="dc-app">APP</span></div>
              <div className="dc-card"><b><Icon name="check" /> Mitgliedschaft angenommen</b><span>@lea.hoffmann wurde aufgenommen.</span>
                <span style={{ color: "#9ba19e" }}>Empfohlen von @mara.vogt<br />Geprüft von einem Admin</span><span>Notiz: „Passt.“</span></div></div></div>
          </div>
          <div className={`slide${i === 2 ? "" : " out"}`}>
            <div className="dc-head"><Icon name="badge-check" /> Accounts verbinden</div>
            <div className="conn-row"><Brand name="tiktok" /> TikTok <span className="st">640k, Stufe 3</span></div>
            <div className="conn-row"><Brand name="youtube" /> YouTube <span className="st">91k, Stufe 2</span></div>
            <div className="conn-row" style={{ opacity: 0.6 }}><Brand name="twitch" /> Twitch <span className="st" style={{ color: "#9ba19e" }}>nicht verbunden</span></div>
            <p style={{ fontSize: 13, color: "#9ba19e", marginTop: "auto" }}>Gelesen werden nur Name und Follower-Zahl.</p>
          </div>
          <div className={`slide${i === 3 ? "" : " out"}`} style={{ alignItems: "center", justifyContent: "center", background: "#34D870" }}>
            <Pass w={200} d={{ name: "Lea Hoffmann", handle: "lea.hoffmann", role: "Creator", no: "0012", since: "Dez. 2026", plats: { tiktok: 640000, youtube: 91000 } }} />
          </div>
        </div>
      </div>
    </div>
  );
}
