import { Brand, Icon, Mark, PLATFORM_COLOR } from "./icons";
import { compact } from "@/lib/format";

export type PassData = {
  name: string; handle: string; role: string; no: string; since: string;
  plats: Record<string, number>; pending?: boolean;
};

function Bars({ seed }: { seed: string }) {
  let s = [...seed].reduce((a, c) => a + c.charCodeAt(0), 5) || 5;
  const w: number[] = [];
  for (let i = 0; i < 26; i++) { s = (s * 16807) % 2147483647; w.push(1 + (s % 3)); }
  return <div className="code">{w.map((x, i) => <i key={i} style={{ width: `calc(${x}*var(--u))` }} />)}</div>;
}

export function Pass({ d, w }: { d: PassData; w?: number }) {
  const mono = (d.name.trim()[0] || "V").toUpperCase();
  return (
    <div className={`pass${d.pending ? " pending" : ""}`} style={w ? ({ ["--w" as string]: `${w}px` } as React.CSSProperties) : undefined}>
      <span className="clip" /><span className="slot" />
      <div className="in">
        <div className="p-top"><span className="word"><Mark />VYNRIX</span><span>Backstage</span></div>
        <div className="p-face"><span className="mono">{mono}</span>{!d.pending && <span className="chk"><Icon name="badge-check" />verifiziert</span>}</div>
        <div><div className="p-name">{d.name}</div></div>
        <div className="p-handle">@{d.handle}, {d.role}</div>
        <div className="p-stats">
          {Object.entries(d.plats).map(([k, v]) => (
            <span key={k}><Brand name={k} color={k === "tiktok" ? "#101512" : PLATFORM_COLOR[k]} />{compact(v)}</span>
          ))}
        </div>
        <div className="p-foot"><div>Nr.<b>{d.no}</b></div><div>Seit<b>{d.since}</b></div><Bars seed={d.handle} /></div>
      </div>
      <span className="holo" />
      {d.pending && <span className="stamp">In Prüfung</span>}
    </div>
  );
}
