# VYNRIX Backstage

Website und Mitgliederbereich für VYNRIX. Next.js 16 (App Router), Supabase (Postgres, Auth mit Discord, Row-Level-Security), gehostet auf Vercel.

## Lokal starten

```bash
npm install
cp .env.example .env.local   # Werte aus Supabase eintragen
npm run dev
```

## Was wo liegt

| Pfad | Inhalt |
| --- | --- |
| `src/app/page.tsx` | Startseite mit Lanyard-Pass, Stories, Bento, Shield, Regeln |
| `src/app/aufnahme` | Discord-Login und Aufnahme-Antrag |
| `src/app/app/*` | Mitgliederbereich: Übersicht, Verzeichnis, Räume, Jobs, Shield, Pass, Support, Admin |
| `src/app/actions.ts` | Alle Server Actions (mit Zod geprüft) |
| `src/proxy.ts` | Session-Refresh, Login-Pflicht für `/app`, CSP mit Nonce |
| `supabase/schema.sql` | Datenbank-Schema mit allen RLS-Regeln |

## Rechte

- Gast: kann sich mit Discord einloggen und einen Antrag stellen.
- Mitglied (`status = verified`): sieht Verzeichnis, Räume, Jobs, Feed, Support.
- Shield (Rolle Administrator/Moderator oder Rang staff+): Personen prüfen, melden, Meldungen bestätigen (nie die eigene).
- Staff: Admin-Seite, Raum-Anfragen, Tickets.
- Admin/Owner: Anträge annehmen oder ablehnen.

Alle Regeln gelten in der Datenbank (RLS), nicht nur in der Oberfläche.

## Ersten Owner setzen

Nach dem ersten Login im Supabase SQL-Editor:

```sql
update public.profiles
set status = 'verified', rank = 'owner', member_no = nextval('public.member_no_seq'), verified_at = now()
where discord_name = 'DEIN_DISCORD_NAME';
```

## Noch offen

- Social-Accounts (TikTok, YouTube, Twitch, Instagram) verbinden: braucht je eine Entwickler-App bei der Plattform.
- Anbindung des VYNRIX-Bots (Java/JDA) an dieselbe Datenbank: Job-Alerts als DM, CVE-Feed schreiben, Rollen synchronisieren.
- Impressum und Datenschutzerklärung mit echten Angaben.
