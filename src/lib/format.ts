import type { Profile } from "./data";
export const nameOf = (p: Pick<Profile, "display_name" | "discord_name">) => p.display_name || p.discord_name || "Mitglied";
export const firstName = (p: Pick<Profile, "display_name" | "discord_name">) => nameOf(p).split(/\s+/)[0];
export const compact = (n: number) => new Intl.NumberFormat("de-DE", { notation: "compact", maximumFractionDigits: 1 }).format(n);
export const monthYear = (d: string | null) => (d ? new Intl.DateTimeFormat("de-DE", { month: "short", year: "numeric" }).format(new Date(d)) : "bald");
export const dateShort = (d: string) => {
  const t = new Date(d);
  const days = (Date.now() - t.getTime()) / 864e5;
  if (days < 1) return "heute";
  if (days < 7) return `vor ${Math.floor(days)} ${Math.floor(days) === 1 ? "Tag" : "Tagen"}`;
  return new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "short" }).format(t);
};
export const CATEGORIES = ["Editor", "Clipper", "Moderator", "Developer", "Manager", "Designer"] as const;
export const ROLES = ["Creator", "Administrator", "Moderator", "Developer"] as const;
const AV = ["#B6A6FF", "#34D870", "#FFC48A", "#7FE8FF", "#D7F27A", "#FFB3C7"];
export const avatarColor = (id: string) => AV[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length];
