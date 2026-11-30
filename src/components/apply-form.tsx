"use client";
import { useActionState, useState } from "react";
import { submitApplication, type FormState } from "@/app/actions";
import { Icon } from "./icons";

const ROLES = ["Creator", "Administrator", "Moderator", "Developer"];

export function ApplyForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitApplication, {});
  const [step, setStep] = useState(1);
  const [roles, setRoles] = useState<string[]>([]);
  const [roleErr, setRoleErr] = useState(false);
  const f = state.fields ?? {};
  const err = (k: string) => f[k] && <span className="err" style={{ display: "flex" }}><Icon name="triangle-alert" /> {f[k]}</span>;
  return (
    <>
      <div className="prog" aria-hidden="true" style={{ gridTemplateColumns: "1fr 1fr" }}><i className="on" /><i className={step === 2 ? "on" : ""} /></div>
      <form action={action} noValidate>
        {roles.map((r) => <input key={r} type="hidden" name="roles" value={r} />)}
        <fieldset hidden={step !== 1} style={{ border: 0, margin: 0, padding: 0 }}>
          <legend className="step-h">Über dich</legend>
          <p className="small" style={{ marginBottom: 20, fontSize: 15 }}>Eingeloggt als <b>{name}</b> über Discord.</p>
          <div className={`field${roleErr || f.roles ? " bad" : ""}`}>
            <span className="lbl" id="roles-l">Was machst du?</span><span className="hint">Mehrere möglich.</span>
            <div className="chips" role="group" aria-labelledby="roles-l">
              {ROLES.map((r) => (
                <button type="button" key={r} className="chip" aria-pressed={roles.includes(r)}
                  onClick={() => { setRoleErr(false); setRoles((x) => (x.includes(r) ? x.filter((y) => y !== r) : [...x, r])); }}>{r}</button>
              ))}
            </div>
            <span className="err"><Icon name="triangle-alert" /> Wähl mindestens eine Rolle.</span>
          </div>
          <div className="field"><label htmlFor="about">Woran arbeitest du gerade?</label>
            <textarea id="about" name="about" maxLength={1000} placeholder="Kanal, Server oder Projekt und wie groß es ist…" /></div>
        </fieldset>
        <fieldset hidden={step !== 2} style={{ border: 0, margin: 0, padding: 0 }}>
          <legend className="step-h">Wer steht für dich ein?</legend>
          <div className="field"><label htmlFor="ref">Discord-Name des Mitglieds, das dich empfiehlt</label>
            <input id="ref" name="ref_name" type="text" spellCheck={false} autoComplete="off" maxLength={64} placeholder="Leer lassen, wenn du niemanden kennst…" />
            <span className="hint">Ohne Empfehlung suchen wir ein Mitglied, das dich bestätigt. Das dauert etwas länger.</span></div>
          <div className="field"><label htmlFor="how">Woher kennt ihr euch?</label>
            <textarea id="how" name="how" maxLength={1000} placeholder="Gemeinsames Projekt, gleicher Server, Kollab…" /></div>
          <div className={`field${f.age_ok ? " bad" : ""}`}><label className="check"><input type="checkbox" name="age_ok" /><span>Ich bin mindestens 16.</span></label>{err("age_ok")}</div>
          <div className={`field${f.rules_ok ? " bad" : ""}`}><label className="check"><input type="checkbox" name="rules_ok" /><span>Ich halte mich an die vier Regeln, vor allem: nichts nach außen tragen.</span></label>{err("rules_ok")}</div>
          <p className="small" style={{ fontSize: 14 }}>Social-Accounts (TikTok, YouTube, Twitch, Instagram) verbindest du nach der Aufnahme in deinem Pass.</p>
          {state.error && <div className="notice warn" role="alert" style={{ marginTop: 16 }}><Icon name="triangle-alert" />{state.error}</div>}
        </fieldset>
        <div className="fnav">
          {step === 2 ? <button type="button" className="btn ghost" onClick={() => setStep(1)}>Zurück</button> : <span />}
          {step === 1
            ? <button type="button" className="btn pri" onClick={() => { if (!roles.length) { setRoleErr(true); return; } setStep(2); scrollTo(0, 0); }}>Weiter</button>
            : <button className="btn pri" disabled={pending}>{pending ? "Wird gesendet…" : "Antrag senden"}</button>}
        </div>
      </form>
    </>
  );
}
