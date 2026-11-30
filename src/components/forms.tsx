"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { createJob, createReport, openTicket, updateProfile, type FormState } from "@/app/actions";
import { Icon } from "./icons";
import { Pass, type PassData } from "./pass";

const Err = ({ m }: { m?: string }) => (m ? <span className="err" style={{ display: "flex" }}><Icon name="triangle-alert" /> {m}</span> : null);
const Ok = ({ s, t }: { s: FormState; t: string }) => (s.ok ? <p className="form-ok" role="status"><Icon name="check" /> {t}</p> : null);
const Fail = ({ s }: { s: FormState }) => (s.error ? <div className="notice warn" role="alert"><Icon name="triangle-alert" />{s.error}</div> : null);

function Dialog({ label, title, children, btnClass = "btn pri sm", icon }: { label: string; title: string; children: (close: () => void) => React.ReactNode; btnClass?: string; icon?: string }) {
  const d = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={btnClass} onClick={() => d.current?.showModal()}>{icon && <Icon name={icon} />}{label}</button>
      <dialog ref={d} onClick={(e) => { if (e.target === d.current) d.current?.close(); }}>
        <div className="dlg-in">
          <button className="dlg-x" type="button" aria-label="Schließen" onClick={() => d.current?.close()}><Icon name="x" /></button>
          <h2 style={{ fontSize: 30, marginBottom: 22 }}>{title}</h2>
          {children(() => d.current?.close())}
        </div>
      </dialog>
    </>
  );
}

export function JobDialog({ categories }: { categories: readonly string[] }) {
  const [s, a, p] = useActionState<FormState, FormData>(createJob, {});
  const [kind, setKind] = useState("biete");
  const f = s.fields ?? {};
  return (
    <Dialog label="Anzeige erstellen" title="Anzeige erstellen" icon="plus">
      {() => s.ok ? <><Ok s={s} t="Veröffentlicht. Die Anzeige steht jetzt in der Liste." /></> : (
        <form action={a} noValidate>
          <input type="hidden" name="kind" value={kind} />
          <div className="field"><span className="lbl">Art</span><div className="chips">
            <button type="button" className="chip" aria-pressed={kind === "biete"} onClick={() => setKind("biete")}>Biete Arbeit</button>
            <button type="button" className="chip" aria-pressed={kind === "suche"} onClick={() => setKind("suche")}>Suche Arbeit</button></div></div>
          <div className={`field${f.title ? " bad" : ""}`}><label htmlFor="jt">Titel</label><input id="jt" name="title" type="text" maxLength={120} placeholder="z. B. Editor für 3 Shorts pro Woche…" /><Err m={f.title} /></div>
          <div className="field"><label htmlFor="jc">Kategorie</label><select id="jc" name="category">{categories.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="field"><label htmlFor="jd">Details</label><input id="jd" name="details" type="text" maxLength={600} placeholder="Bezahlung, Umfang, Zeiten…" /></div>
          <Fail s={s} />
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}><button className="btn pri" disabled={p}>{p ? "Wird veröffentlicht…" : "Veröffentlichen"}</button></div>
        </form>)}
    </Dialog>
  );
}

export function TicketDialog({ target, label }: { target: "staff" | "management"; label: string }) {
  const [s, a, p] = useActionState<FormState, FormData>(openTicket, {});
  return (
    <Dialog label={label} title={target === "staff" ? "An Staff" : "An Management"} btnClass="btn ghost sm">
      {() => s.ok ? <Ok s={s} t="Ticket geöffnet. Du siehst es unten in deiner Liste." /> : (
        <form action={a} noValidate>
          <input type="hidden" name="target" value={target} />
          <div className={`field${s.fields?.body ? " bad" : ""}`}><label htmlFor={`tk-${target}`}>Worum geht&apos;s?</label><textarea id={`tk-${target}`} name="body" maxLength={2000} /><Err m={s.fields?.body} /></div>
          <Fail s={s} />
          <div style={{ display: "flex", justifyContent: "flex-end" }}><button className="btn pri" disabled={p}>{p ? "Wird geöffnet…" : "Ticket öffnen"}</button></div>
        </form>)}
    </Dialog>
  );
}

export function ReportDialog() {
  const [s, a, p] = useActionState<FormState, FormData>(createReport, {});
  const f = s.fields ?? {};
  return (
    <Dialog label="Person melden" title="Person melden" btnClass="btn ghost sm" icon="triangle-alert">
      {() => s.ok ? <Ok s={s} t="Meldung gespeichert. Sie gilt, sobald ein zweiter Admin sie bestätigt." /> : (
        <form action={a} noValidate>
          <p className="small" style={{ fontSize: 15, marginTop: -10, marginBottom: 20 }}>Die Meldung zählt erst, wenn ein zweiter Admin sie bestätigt. Die Person kann widersprechen.</p>
          <div className={`field${f.subject ? " bad" : ""}`}><label htmlFor="rs">Discord-ID oder Minecraft-Name</label><input id="rs" name="subject" type="text" spellCheck={false} maxLength={64} /><Err m={f.subject} /></div>
          <div className={`field${f.reason ? " bad" : ""}`}><label htmlFor="rr">Was ist passiert?</label><textarea id="rr" name="reason" maxLength={2000} placeholder="Was, wann, auf welchem Server…" /><Err m={f.reason} /></div>
          <div className={`field${f.evidence_url ? " bad" : ""}`}><label htmlFor="re">Link zum Beleg</label><input id="re" name="evidence_url" type="url" inputMode="url" placeholder="https://…" /><span className="hint">Screenshot oder Log, z. B. als Discord- oder Imgur-Link.</span><Err m={f.evidence_url} /></div>
          <Fail s={s} />
          <div style={{ display: "flex", justifyContent: "flex-end" }}><button className="btn pri" disabled={p}>{p ? "Wird gesendet…" : "Meldung senden"}</button></div>
        </form>)}
    </Dialog>
  );
}

export function ProfileForm({ name, niche, wants }: { name: string; niche: string; wants: string }) {
  const [s, a, p] = useActionState<FormState, FormData>(updateProfile, {});
  const f = s.fields ?? {};
  return (
    <form action={a} noValidate>
      <div className={`field${f.display_name ? " bad" : ""}`}><label htmlFor="pn">Name auf dem Pass</label><input id="pn" name="display_name" type="text" defaultValue={name} maxLength={60} /><Err m={f.display_name} /></div>
      <div className="field"><label htmlFor="pi">Nische</label><input id="pi" name="niche" type="text" defaultValue={niche} maxLength={120} placeholder="z. B. Comedy, Minecraft-Server, Discord-Bots…" /></div>
      <div className="field"><label htmlFor="pw">Suchst oder bietest du gerade was?</label><input id="pw" name="wants" type="text" defaultValue={wants} maxLength={80} placeholder="z. B. sucht Editor…" /></div>
      <Fail s={s} /><Ok s={s} t="Gespeichert." />
      <button className="btn pri sm" disabled={p}>{p ? "Speichert…" : "Speichern"}</button>
    </form>
  );
}

export function StoryDialog({ d }: { d: PassData }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {}, []);
  return (
    <>
      <button className="btn pri" type="button" onClick={() => ref.current?.showModal()}><Icon name="share-2" /> Pass als Story teilen</button>
      <dialog ref={ref} onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
        <div className="dlg-in">
          <button className="dlg-x" type="button" aria-label="Schließen" onClick={() => ref.current?.close()}><Icon name="x" /></button>
          <h2 style={{ fontSize: 30 }}>Als Story teilen</h2>
          <p className="small" style={{ fontSize: 15, marginTop: 8 }}>So sieht dein Pass im Story-Format aus. Mach einen Screenshot und poste ihn.</p>
          <div className="story"><Pass d={d} w={190} /><span className="cap">Ich bin backstage.</span></div>
        </div>
      </dialog>
    </>
  );
}
