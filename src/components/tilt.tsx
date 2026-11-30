"use client";
import { useRef } from "react";

export function Tilt({ children }: { children: React.ReactNode }) {
  const f = useRef<HTMLDivElement>(null);
  return (
    <div className="rig2"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches || !f.current) return;
        const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        f.current.style.transition = "transform .08s linear"; f.current.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 10}deg)`;
        (f.current.firstElementChild as HTMLElement)?.style.setProperty("--h", `${50 + x * 60}%`);
      }}
      onPointerLeave={() => { if (f.current) { f.current.style.transition = "transform .5s cubic-bezier(.23,1,.32,1)"; f.current.style.transform = ""; } }}>
      <div className="flip" ref={f}>{children}</div>
    </div>
  );
}
