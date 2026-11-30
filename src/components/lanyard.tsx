"use client";
import { useEffect, useRef } from "react";
import { Pass, type PassData } from "./pass";

/* Verlet rope from the top edge + a hinged card; sleeps when still; static under reduced motion. */
export function Lanyard({ d, label }: { d: PassData; label: string }) {
  const rig = useRef<HTMLDivElement>(null), hang = useRef<HTMLDivElement>(null), flip = useRef<HTMLDivElement>(null);
  const pathA = useRef<SVGPathElement>(null), pathB = useRef<SVGPathElement>(null);

  useEffect(() => {
    const R = rig.current!, H = hang.current!, F = flip.current!, A = pathA.current!, B = pathB.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = 13; type Pt = { x: number; y: number; px: number; py: number };
    let P: Pt[] = [], anchor = { x: 0, y: 0 }, seg = 20, dragging = false, ptr: { x: number; y: number } | null = null;
    let grab = { x: 0, y: 0 }, th = 0, om = 0, raf = 0, lastVx = 0, started = false, idle = 0, last = 0, acc = 0;
    const card = () => F.firstElementChild as HTMLElement | null;
    const layout = (init: boolean) => {
      const r = R.getBoundingClientRect(); const narrow = r.width < 520 || innerWidth <= 900;
      anchor = { x: r.width * (narrow ? 0.5 : 0.52), y: narrow ? 0 : -30 };
      const len = Math.min(r.height * (narrow ? 0.3 : 0.36), narrow ? 170 : 270); seg = len / (N - 1);
      if (init || !P.length) {
        P = [];
        for (let i = 0; i < N; i++) { const x = still ? anchor.x : anchor.x - i * seg * 0.98, y = still ? anchor.y + i * seg : anchor.y + i * seg * 0.12; P.push({ x, y, px: x, py: y }); }
      } else { P[0].x = P[0].px = anchor.x; P[0].y = P[0].py = anchor.y; }
    };
    const step = (dt: number) => {
      const g = 2600, d = 0.992;
      for (let i = 1; i < N; i++) { const p = P[i]; if (dragging && i === N - 1) continue; const vx = (p.x - p.px) * d, vy = (p.y - p.py) * d; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g * dt * dt; }
      if (dragging && ptr) {
        const e = P[N - 1]; e.px = e.x; e.py = e.y; let tx = ptr.x - grab.x, ty = ptr.y - grab.y;
        const dx = tx - anchor.x, dy = ty - anchor.y, dist = Math.hypot(dx, dy), max = seg * (N - 1) * 0.995;
        if (dist > max) { tx = anchor.x + (dx / dist) * max; ty = anchor.y + (dy / dist) * max; }
        e.x = tx; e.y = ty;
      }
      for (let k = 0; k < 14; k++) {
        P[0].x = anchor.x; P[0].y = anchor.y;
        for (let i = 0; i < N - 1; i++) {
          const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy) || 1, df = (dd - seg) / dd;
          const wa = i === 0 ? 0 : 0.5, wb = dragging && i + 1 === N - 1 ? 0 : i === 0 ? 1 : 0.5, s = wa + wb || 1;
          a.x += (dx * df * wa) / s; a.y += (dy * df * wa) / s; b.x -= (dx * df * wb) / s; b.y -= (dy * df * wb) / s;
        }
      }
      const e = P[N - 1];
      const ax = started ? Math.max(-9000, Math.min(9000, (e.x - e.px - lastVx) / (dt * dt))) : 0; lastVx = e.x - e.px; started = true;
      const L = (card()?.offsetHeight ?? 400) * 0.5;
      const alpha = -(2600 / L) * Math.sin(th) - (ax / L) * Math.cos(th) * 0.9 - 3.2 * om;
      om += alpha * dt; th = Math.max(-1.2, Math.min(1.2, th + om * dt));
    };
    const draw = () => {
      const e = P[N - 1]; let d = `M${P[0].x.toFixed(1)} ${P[0].y.toFixed(1)}`;
      for (let i = 1; i < N - 1; i++) { const mx = (P[i].x + P[i + 1].x) / 2, my = (P[i].y + P[i + 1].y) / 2; d += ` Q${P[i].x.toFixed(1)} ${P[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`; }
      d += ` L${e.x.toFixed(1)} ${(e.y + 14).toFixed(1)}`; A.setAttribute("d", d); B.setAttribute("d", d);
      const c = card(); if (!c) return; const w = c.offsetWidth, vx = e.x - e.px, vy = e.y - e.py;
      const ry = Math.max(-38, Math.min(38, vx * 1.6)), rx = Math.max(-14, Math.min(14, -vy * 0.7));
      H.style.transform = `translate(${(e.x - w / 2).toFixed(1)}px,${(e.y + 14).toFixed(1)}px) rotate(${th.toFixed(3)}rad)`;
      H.style.transformOrigin = `${w / 2}px 0`;
      F.style.transform = `rotateY(${ry.toFixed(1)}deg) rotateX(${rx.toFixed(1)}deg)`; c.style.setProperty("--h", `${50 + ry * 1.2}%`);
    };
    const loop = (t: number) => {
      if (!last) last = t; acc += Math.min(0.05, (t - last) / 1000); last = t; const dt = 1 / 120;
      while (acc >= dt) { step(dt); acc -= dt; } draw();
      const e = P[N - 1]; const en = Math.abs(e.x - e.px) + Math.abs(e.y - e.py) + Math.abs(om) * 0.5;
      idle = en < 0.02 && !dragging ? idle + 1 : 0; if (idle > 40) { raf = 0; last = 0; return; }
      raf = requestAnimationFrame(loop);
    };
    const wake = () => { if (!raf && !still) { idle = 0; raf = requestAnimationFrame(loop); } };
    const local = (ev: PointerEvent) => { const r = R.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
    const down = (ev: PointerEvent) => { if (still) return; ev.preventDefault(); const p = local(ev), e = P[N - 1]; dragging = true; ptr = p; grab = { x: p.x - e.x, y: p.y - e.y }; H.classList.add("drag"); H.setPointerCapture(ev.pointerId); wake(); };
    const move = (ev: PointerEvent) => { if (dragging) ptr = local(ev); };
    const up = () => { dragging = false; H.classList.remove("drag"); wake(); };
    const key = (ev: KeyboardEvent) => { if (still) return; const k = ({ ArrowLeft: -14, ArrowRight: 14 } as Record<string, number>)[ev.key]; if (k) { ev.preventDefault(); P[N - 1].px -= k; wake(); } };
    H.addEventListener("pointerdown", down); H.addEventListener("pointermove", move); H.addEventListener("pointerup", up); H.addEventListener("pointercancel", up); H.addEventListener("keydown", key);
    layout(true);
    if (still) { for (let i = 0; i < 900; i++) step(1 / 120); draw(); } else { draw(); setTimeout(wake, 250); }
    const ro = new ResizeObserver(() => { layout(false); if (still) for (let i = 0; i < 600; i++) step(1 / 120); draw(); wake(); });
    ro.observe(R);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); H.removeEventListener("pointerdown", down); H.removeEventListener("pointermove", move); H.removeEventListener("pointerup", up); H.removeEventListener("pointercancel", up); H.removeEventListener("keydown", key); };
  }, []);

  return (
    <div className="rig" ref={rig}>
      <svg className="strap" aria-hidden="true">
        <defs><path id="strapPath" ref={pathA} /></defs>
        <path ref={pathB} />
        <text dy="4"><textPath href="#strapPath">VYNRIX   VYNRIX   VYNRIX   VYNRIX   VYNRIX   VYNRIX   VYNRIX   VYNRIX</textPath></text>
      </svg>
      <div className="hang" ref={hang} tabIndex={0} role="img" aria-label={label}>
        <div className="flip" ref={flip}><Pass d={d} /></div>
      </div>
    </div>
  );
}
