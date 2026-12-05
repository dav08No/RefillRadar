# RefillRadar

Verwalte Medikamente, Katheter und Pflegeprodukte und bestelle rechtzeitig nach.
Installierbar als App (PWA) auf Handy und PC.

- **Ampel pro Produkt:** grün (> 14 Tage), gelb (8–14), rot (≤ 7). Dazu das Datum, an dem das Produkt voraussichtlich leer ist.
- **Zwei Verbrauchsarten:**
  - *Täglich*: Die App zählt den Bestand automatisch herunter.
  - *Unregelmässig*: Du tippst «Packung geöffnet». Die App warnt, sobald nur noch eine geschlossene Packung da ist (Grenze einstellbar).
- **Schnell erfassen:** Lieferung (+ Packungen), Bestand nach dem Zählen korrigieren, Packung geöffnet.
- **Warnungen:** ein täglicher Check sendet Push und E-Mail, pro Produkt nur einmal, bis wieder aufgefüllt wurde.
- **Datenschutz:** Daten liegen in Zürich, jede Zeile ist per Row Level Security an dein Konto gebunden. Es gibt kein Tracking und keine Produktnamen in Nachrichten, URLs oder Logs.

Stack: Next.js 16 (App Router, TypeScript), Supabase (Postgres, Auth, RLS), Vercel (Hosting + Schedules), Web Push (VAPID), Resend.

---

## So funktioniert der Bestand

Gespeichert wird nur der **letzte gezählte Stand mit Zeitpunkt** (`counted_stock`, `counted_at`). Kein Job verändert Werte.

```
aktueller Bestand = counted_stock − daily_usage × Tage seit counted_at   (nie < 0)
Reichweite        = floor(aktueller Bestand / daily_usage)              (volle Tage)
Leer-Datum        = jetzt + aktueller Bestand / daily_usage
```

- **Lieferung:** aktueller Bestand + Packungen × Packungsgrösse wird zum neuen gezählten Stand.
- **Verbrauch ändern:** Ein Trigger setzt zuerst einen neuen Basiswert mit dem alten Verbrauch. So entsteht kein Sprung.
- **Modus wechseln:** Der Bestand wird automatisch umgerechnet (Einheiten ↔ geschlossene Packungen).
- Dieselbe Logik existiert zweimal: in `src/lib/stock.ts` (mit Unit-Tests) und in SQL (`compute_stock`, `compute_is_low`) für Trigger und Bestandsaktionen. Wer eine Seite ändert, muss die andere mitziehen.

## Projektstruktur

```
supabase/migrations/        Schema, RLS, Trigger, Funktion record_stock
src/proxy.ts                Session-Erneuerung + Login-Schutz (Next 16: ehemals middleware)
src/app/
  (app)/                    geschützte Seiten
    page.tsx                Übersicht (knappe zuoberst)
    produkte/neu            Produkt hinzufügen
    produkte/[id]           Detail: Lieferung, Zählen, Packung geöffnet, Verlauf
    produkte/[id]/bearbeiten
    einstellungen/          Push, E-Mail, Export, Konto löschen
    passwort-neu/
  (auth)/                   Login, Registrierung, Passwort vergessen
  (public)/                 Datenschutz, Impressum (Vorlagen!)
  auth/callback/            Ziel von E-Mail-Links
  api/schedule/daily-check/ täglicher Check (privater Vercel-Schedule)
  api/export/               Datenexport als JSON
  pwa-icons/[size]/         PNG-Icons (generiert)
  manifest.ts               PWA-Manifest
public/sw.js                Service Worker (nur Push, kein Offline-Cache)
src/lib/
  stock.ts (+ .test.ts)     Bestandslogik
  notify/                   Push, E-Mail, täglicher Check
  supabase/                 Clients (Browser, Server, Admin)
  i18n/de-CH.ts             alle Texte
src/components/             Designsystem (siehe DESIGN.md)
scripts/e2e.mjs             End-to-End-Test im Browser
```

---

## Setup (lokal)

Voraussetzungen: Node 20+ und ein Supabase-Projekt. Das Projekt `refillradar` in eu-central-2 (Zürich) existiert bereits, die Migration ist eingespielt.

```bash
npm install
cp .env.example .env.local   # Werte eintragen, siehe unten
npm run dev                  # http://localhost:3000
```

### Umgebungsvariablen

| Variable | Wo | Woher |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | überall | Supabase › Project Settings › API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | überall | Supabase › API Keys › Publishable key |
| `SUPABASE_SECRET_KEY` | **nur Server** | Supabase › API Keys › Secret key. Nur für den täglichen Check und «Konto löschen» |
| `NEXT_PUBLIC_SITE_URL` | überall | z.B. `https://refillradar.vercel.app`. Wird für Links in E-Mails gebraucht |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Push | `npx web-push generate-vapid-keys` (lokal schon erzeugt) |
| `VAPID_SUBJECT` | Push | `mailto:deine@adresse` |
| `RESEND_API_KEY` | E-Mail | resend.com › API Keys |
| `EMAIL_FROM` | E-Mail | ohne eigene Domain: `RefillRadar <onboarding@resend.dev>` |
| `ALLOW_SIGNUP` | Server | `true` nur, solange du dein Konto anlegst |

> **Resend ohne eigene Domain** sendet nur an die E-Mail-Adresse deines Resend-Kontos. Für einen einzelnen Nutzer reicht das. Für weitere Nutzer musst du eine Domain verifizieren.

### Datenbank (neues Projekt)

```bash
npx supabase link --project-ref <ref>
npx supabase db push          # spielt supabase/migrations ein
```

### Tests

```bash
npm test          # Unit-Tests der Bestandslogik (Vitest)
npm run typecheck
npm run lint
# Browser-Test (Dev-Server muss laufen, Testkonto ohne Produkte):
npx playwright install chromium
E2E_EMAIL=test@... E2E_PASSWORD=... npm run e2e
```

---

## Deployment (Vercel)

1. **Repository** auf GitHub pushen und in Vercel importieren. Framework: Next.js.
2. **Umgebungsvariablen** in Vercel › Settings › Environment Variables setzen (Tabelle oben). `NEXT_PUBLIC_SITE_URL` = deine Vercel- oder eigene Domain. `SUPABASE_SECRET_KEY` und `VAPID_PRIVATE_KEY` als *Sensitive* markieren.
3. **Region:** `vercel.json` setzt `fra1` (Frankfurt), das ist die nächste Region zu Zürich.
4. **Supabase Auth konfigurieren** (Dashboard › Authentication):
   - *URL Configuration › Site URL*: deine Domain
   - *Redirect URLs*: `https://deine-domain/auth/callback`
   - *Sign In / Providers › Email*: «Confirm email» an. Minimale Passwortlänge 10.
5. **Deploy.** Dann die App öffnen, unter `/registrieren` dein Konto anlegen und die E-Mail bestätigen.
6. **Registrierung schliessen:**
   - Vercel: `ALLOW_SIGNUP=false` setzen und neu deployen.
   - Supabase › Authentication › Sign In / Providers: **«Allow new users to sign up» ausschalten.** Nur dieser Schalter sperrt die Registrierung wirklich, auch an der App vorbei.
7. **Täglicher Check** (Vercel Schedules, `vercel.json` › `schedules.daily-check`): täglich 07:00 Uhr Europe/Zurich. Im Hobby-Plan kann er bis zu 15 Minuten später laufen. Das Ziel ist eine *private* Funktion, die nur der Vercel-Scheduler aufrufen kann.
   - Prüfen: Vercel › Projekt › **Schedules**, dort «Run Schedule». Oder: `vercel schedules invoke daily-check`.
   - Falls der Build `function` nicht findet: `vercel build` ausführen und den Pfad unter `.vercel/output/functions` nachsehen (ohne `.func`), dann `vercel.json` anpassen.
8. **Testen:** In der App unter Einstellungen «Push aktivieren» und «Test-Nachricht senden».

### PWA installieren

- **iPhone (iOS 16.4+):** In Safari öffnen, dann Teilen › «Zum Home-Bildschirm». Die App vom Home-Bildschirm starten, anmelden und unter Einstellungen Push aktivieren. Push funktioniert auf dem iPhone nur in der installierten App.
- **Android / Chrome / Edge:** Menü › «App installieren».
- **Mac / PC:** In Chrome oder Edge das Installations-Symbol in der Adressleiste anklicken.

---

## Datenschutz & Sicherheit

- **RLS auf allen Tabellen:** `user_id = auth.uid()`. Gegen die Datenbank getestet: Ein anderer Nutzer sieht keine Zeilen und kann nichts ändern, anonym gibt es gar keinen Zugriff.
- **Bestandsaktionen** laufen über `record_stock` (security invoker, also gilt RLS) und sperren die Zeile (`for update`).
- **Server-Cache:** Seiten werden nie serverseitig gecacht (`Cache-Control: private, no-store`). Cache Components ist bewusst aus.
- **URLs** enthalten nur UUIDs. Der Seitentitel der Detailseite ist neutral («Produkt»).
- **Logs** des täglichen Checks enthalten nur Zahlen. Push-Fehler werden ohne Endpunkt geloggt.
- **Push und E-Mail:** nur «Ein Produkt wird knapp. Öffne die App.»
- **Kein Analytics, kein Tracking.** Dazu Security-Header: HSTS, `X-Frame-Options: DENY`, `no-referrer`.
- **Nutzerrechte:** Export aller Daten (JSON) und Konto löschen (Cascade über alle Tabellen) unter Einstellungen.
- **Vorlagen:** `datenschutz` und `impressum` sind Vorlagen. Platzhalter ersetzen und vor öffentlicher Nutzung rechtlich prüfen lassen.

## Weiterentwickeln

- **Einnahme-Erinnerungen** (geplant): neue Tabelle `intake_schedules (id, user_id, product_id → products, times time[], days int[], active)` mit gleichem RLS-Muster. Dazu dynamische Vercel-Schedules pro Erinnerung (`@vercel/schedules`, Ziel: Queue-Topic). Am bestehenden Schema muss dafür nichts umgebaut werden.
- **Mehrere Nutzer:** schon vorbereitet (RLS, Einstellungen pro Nutzer, Registrierung per Schalter). Für E-Mails an andere Adressen eine Domain bei Resend verifizieren.
- **Weitere Sprachen:** `src/lib/i18n/de-CH.ts` kopieren, z.B. als `fr-CH.ts`.
- **Schwellen pro Nutzer** (statt fix 7/14 Tage): `LOW_DAYS`/`WARN_DAYS` in `stock.ts` und `compute_is_low` in SQL anpassen.
