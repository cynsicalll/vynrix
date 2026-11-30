import { LU, SI } from "./icon-data";

export function Icon({ name, className = "i" }: { name: string; className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: LU[name] ?? "" }} />;
}

export const PLATFORM_COLOR: Record<string, string> = {
  tiktok: "currentColor", youtube: "#FF0000", twitch: "#9146FF", instagram: "#E4405F", discord: "#5865F2",
};

export function Brand({ name, color }: { name: string; color?: string }) {
  return (
    <svg className="b" viewBox="0 0 24 24" aria-hidden="true" fill={color ?? PLATFORM_COLOR[name]}>
      <path d={SI[name]} />
    </svg>
  );
}

export function Mark() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4h5.2L12 15.2 15.8 4H21l-6.6 16H9.6z" fill="currentColor" /></svg>;
}
