"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSession, CATEGORIES, ROLES } from "@/lib/data";

export type FormState = { ok?: boolean; error?: string; fields?: Record<string, string> };

async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

export async function signInWithDiscord(formData: FormData) {
  const next = String(formData.get("next") || "/aufnahme");
  const { supabase } = await getSession();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "discord",
    options: { redirectTo: `${await siteUrl()}/auth/callback?next=${encodeURIComponent(next.startsWith("/") ? next : "/aufnahme")}`, scopes: "identify" },
  });
  if (error || !data.url) redirect("/aufnahme?error=login");
  redirect(data.url);
}

const applicationSchema = z.object({
  roles: z.array(z.enum(ROLES)).min(1, "Wähl mindestens eine Rolle."),
  about: z.string().trim().max(1000).optional(),
  ref_name: z.string().trim().max(64).optional(),
  how: z.string().trim().max(1000).optional(),
  age_ok: z.literal(true, { message: "Mitglied werden kannst du ab 16." }),
  rules_ok: z.literal(true, { message: "Ohne die Regeln geht es nicht." }),
});

export async function submitApplication(_: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await getSession();
  if (!user) return { error: "Bitte zuerst mit Discord einloggen." };
  const parsed = applicationSchema.safeParse({
    roles: fd.getAll("roles"), about: fd.get("about") || undefined, ref_name: (String(fd.get("ref_name") || "").replace(/^@/, "")) || undefined,
    how: fd.get("how") || undefined, age_ok: fd.get("age_ok") === "on", rules_ok: fd.get("rules_ok") === "on",
  });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    parsed.error.issues.forEach((i) => { fields[String(i.path[0])] = i.message; });
    return { fields };
  }
  const { error } = await supabase.from("applications").insert(parsed.data);
  if (error) return { error: error.code === "23505" ? "Du hast schon einen offenen Antrag." : "Senden hat nicht geklappt. Versuch es gleich nochmal." };
  revalidatePath("/aufnahme");
  return { ok: true };
}

async function requireVerified() {
  const s = await getSession();
  if (!s.user || s.profile?.status !== "verified") throw new Error("Nur für verifizierte Mitglieder.");
  return s;
}

export async function joinRoom(fd: FormData) {
  const { supabase, user } = await requireVerified();
  const room = String(fd.get("room")); const mode = fd.get("mode") === "join" ? "joined" : "requested";
  await supabase.from("room_members").insert({ room_id: room, user_id: user!.id, status: mode });
  revalidatePath("/app/raeume");
}

const jobSchema = z.object({
  kind: z.enum(["biete", "suche"]),
  title: z.string().trim().min(3, "Gib der Anzeige einen Titel.").max(120),
  category: z.enum(CATEGORIES),
  details: z.string().trim().max(600).optional(),
});
export async function createJob(_: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await requireVerified();
  const p = jobSchema.safeParse({ kind: fd.get("kind"), title: fd.get("title"), category: fd.get("category"), details: fd.get("details") || undefined });
  if (!p.success) return { fields: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const { error } = await supabase.from("jobs").insert(p.data);
  if (error) return { error: "Veröffentlichen hat nicht geklappt." };
  revalidatePath("/app/jobs");
  return { ok: true };
}
export async function toggleJob(fd: FormData) {
  const { supabase } = await requireVerified();
  await supabase.from("jobs").update({ active: fd.get("active") === "1" }).eq("id", String(fd.get("id")));
  revalidatePath("/app/jobs");
}
export async function toggleAlert(fd: FormData) {
  const { supabase, user } = await requireVerified();
  const category = String(fd.get("category"));
  if (!(CATEGORIES as readonly string[]).includes(category)) return;
  if (fd.get("on") === "1") await supabase.from("job_alerts").insert({ user_id: user!.id, category });
  else await supabase.from("job_alerts").delete().eq("user_id", user!.id).eq("category", category);
  revalidatePath("/app/jobs");
}

export async function openTicket(_: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await requireVerified();
  const p = z.object({ target: z.enum(["staff", "management"]), body: z.string().trim().min(3, "Schreib kurz dein Anliegen.").max(2000) })
    .safeParse({ target: fd.get("target"), body: fd.get("body") });
  if (!p.success) return { fields: { body: p.error.issues[0].message } };
  const { error } = await supabase.from("tickets").insert(p.data);
  if (error) return { error: "Ticket konnte nicht geöffnet werden." };
  revalidatePath("/app/support");
  return { ok: true };
}

export async function createReport(_: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await requireVerified();
  const p = z.object({
    subject: z.string().trim().min(2, "Wen willst du melden?").max(64),
    reason: z.string().trim().min(10, "Beschreib in ein, zwei Sätzen, was passiert ist.").max(2000),
    evidence_url: z.union([z.literal(""), z.string().trim().url("Link muss mit https:// anfangen.").startsWith("https://", "Link muss mit https:// anfangen.")]).optional(),
  }).safeParse({ subject: fd.get("subject"), reason: fd.get("reason"), evidence_url: fd.get("evidence_url") ?? "" });
  if (!p.success) return { fields: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const { error } = await supabase.from("reports").insert({ ...p.data, evidence_url: p.data.evidence_url || null });
  if (error) return { error: "Meldung konnte nicht gespeichert werden. Nur Admins und Mods können melden." };
  revalidatePath("/app/shield");
  return { ok: true };
}
export async function confirmReport(fd: FormData) {
  const { supabase } = await requireVerified();
  await supabase.rpc("confirm_report", { report_id: String(fd.get("id")) });
  revalidatePath("/app/shield");
}

export async function decideApplication(fd: FormData) {
  const { supabase } = await requireVerified();
  await supabase.rpc("decide_application", { app_id: String(fd.get("id")), approve: fd.get("approve") === "1", decision_note: String(fd.get("note") || "") });
  revalidatePath("/app/admin");
}
export async function decideRoom(fd: FormData) {
  const { supabase } = await requireVerified();
  const room = String(fd.get("room")), user = String(fd.get("user"));
  if (fd.get("approve") === "1") await supabase.from("room_members").update({ status: "joined" }).eq("room_id", room).eq("user_id", user);
  else await supabase.from("room_members").delete().eq("room_id", room).eq("user_id", user);
  revalidatePath("/app/admin");
}

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await requireVerified();
  const p = z.object({ display_name: z.string().trim().min(1, "Name darf nicht leer sein.").max(60), niche: z.string().trim().max(120), wants: z.string().trim().max(80) })
    .safeParse({ display_name: fd.get("display_name"), niche: fd.get("niche") ?? "", wants: fd.get("wants") ?? "" });
  if (!p.success) return { fields: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const { error } = await supabase.from("profiles").update(p.data).eq("id", user!.id);
  if (error) return { error: "Speichern hat nicht geklappt." };
  revalidatePath("/app", "layout");
  return { ok: true };
}
export async function togglePass(fd: FormData) {
  const { supabase, user } = await requireVerified();
  await supabase.from("linked_accounts").update({ show_on_pass: fd.get("on") === "1" }).eq("user_id", user!.id).eq("platform", String(fd.get("platform")));
  revalidatePath("/app/pass");
}
