# RefillRadar – Designsystem

**Leitidee:** Ein ruhiges Instrument, das nur dann laut wird, wenn es nötig ist.
Die Grundfarben sind Neutraltöne mit einem leichten Salbei-Ton, dazu ein tiefes Petrol als Marke. Das wirkt persönlich und nicht klinisch.
Die Ampel ist die einzige laute Farbe. Eine Information wird nie nur über die Farbe vermittelt: Jede Stufe hat eine eigene Form, eine Farbe und ein Wort.

Quelle der Wahrheit: `src/app/globals.css` (Tokens) und `src/components/ui.tsx` (Bausteine).

## Marke

- **Name:** RefillRadar. Er ist bewusst neutral und erscheint auf dem Sperrbildschirm, ohne auf Gesundheit hinzuweisen.
- **Bildmarke:** ein Radar mit zwei Ringen, einem Sweep und einem gelben «Ping». Der Ping steht für ein Produkt, das gleich auffällt.
- **Wortmarke:** «Refill» in Tinte, «Radar» in Petrol, gesetzt in Space Grotesk Bold. Auf der dunklen Markenfläche: heller Kreis, «Radar» im Ping-Gelb.
- **Claim:** «Rechtzeitig nachbestellen.»

## Farben

| Token | Hell | Dunkel | Rolle |
|---|---|---|---|
| `bg` | #eef2f1 | #0b1514 | Seitenhintergrund (Salbei-Grau) |
| `surface` | #ffffff | #12201e | Karten, Eingabefelder |
| `surface-2` | #e2e9e7 | #1a2c29 | Stepper-Knöpfe, Notizen |
| `ink` | #10201d | #e6efed | Text |
| `ink-2` | #485955 | #a1b3af | Sekundärtext (≥ 7:1 auf surface) |
| `line` | #d0dad7 | #253836 | Rahmen |
| `accent` | #0d5c66 | #6cc6cc | Marke (Petrol), Primärknöpfe, Fokus |
| `accent-soft` | #d8ecec | #123336 | ausgewählte Optionen |
| `brand` / `brand-2` | #0a3a41 / #0f4a52 | #08292d / #0d3539 | dunkle Markenfläche: Seitenleiste, Login |
| `brand-ink` / `brand-ink-2` | #e3f1f0 / #9fc3c1 | #dceeed / #8fb5b2 | Text auf der Markenfläche |
| `ping` | #f0a92b | #f2b53a | Radar-Ping im Logo, aktiver Navigationspunkt |

### Ampel

| Stufe | Bedeutung | Symbol | Wort | Text / Hintergrund / Balken (hell) |
|---|---|---|---|---|
| `low` | ≤ 7 Tage bzw. ≤ Grenze Packungen | Dreieck mit ! | Knapp | #b42318 / #fdeceb / #d92d20 |
| `warn` | 8–14 Tage bzw. Grenze + 1 | Uhr | Bald | #7a4300 / #fff1cf / #e5a11b |
| `ok` | > 14 Tage | Haken | Genug | #1a6b35 / #e1f2e5 / #2b9a52 |
| `idle` | kein fester Verbrauch | Strich | Kein Verbrauch | #485955 / #e2e9e7 / #98a8a4 |

Text auf Ampel-Hintergrund erreicht mindestens WCAG AA (4.5:1), in beiden Themes.

## Typografie

- **Text:** Atkinson Hyperlegible Next. Das Braille Institute hat sie für Menschen mit Sehbeeinträchtigung entwickelt. Sie unterscheidet Zeichen wie 1, l und I eindeutig.
- **Titel und Zahlen:** Space Grotesk, mit `tabular-nums` für Zahlen (Klasse `.num`).
- Grundgrösse 17px. Hauptzahl auf Karten 30px, auf der Detailseite 48px.
- Keine Schrift unter 14px.

## Form & Raum

- Radius: Karten `1.25rem`, Bedienelemente `0.875rem`, Badges rund.
- Abstände über `gap` (4 / 12 / 16 / 24px). Seitenrand mindestens 16px plus Safe Area.
- **Handy:** eine Spalte (max. 36rem), Navigation unten.
- **Desktop (ab 1024px):** Seitenleiste links (17rem, Markenfläche), Inhalt bis 72rem breit. Die Übersicht zeigt die Produkte im Raster (2–3 Spalten). Auf der Detailseite stehen links Info und Verlauf, rechts die Bestandsaktionen. Formulare sind höchstens 48rem breit.
- **Produktformular:** Oben steht nur das Nötigste (Name, Kategorie, Verbrauchsart, Verbrauch, Packungsgrösse, Bestand). Alles andere liegt in der zugeklappten Liste «Details (optional)».

## Bedienung

- **Touch-Ziele:** mindestens 56px hoch (`min-h-14`), die untere Navigation 64px.
- **Einhändig:** Die Navigation liegt unten. Die wichtigsten Aktionen (Lieferung, Packung geöffnet) stehen oben auf der Detailseite und sind volle Breite.
- **Zahlen eingeben:** Stepper mit grossen −/+ Knöpfen, `inputMode="decimal"`, Komma und Punkt erlaubt.
- **Auswahl:** grosse Radio-Kacheln statt Dropdowns.
- **Gefährliche Aktionen:** zweistufig, mit einer eigenen Bestätigung in der Seite statt eines Browser-Dialogs.

## Komponenten (`src/components`)

| Baustein | Datei | Zweck |
|---|---|---|
| `Button`, `ButtonLink`, `buttonClass` | ui.tsx | primary / secondary / danger / ghost; lg / md |
| `Card` | ui.tsx | einzige erhöhte Fläche |
| `StatusBadge`, `StatusIcon`, `RangeMeter` | ui.tsx | Ampel (Form + Farbe + Wort), Balken 0–30 Tage mit Marken bei 7/14 |
| `Field`, `Input`, `ChoiceGroup` | ui.tsx | Formular mit Label, Hinweis, Fehler (aria-describedby) |
| `Notice` | ui.tsx | Meldungen mit role=status/alert |
| `PageHeader` | ui.tsx | Titel + Zurück + Aktion |
| `Stepper`, `SubmitButton`, `ConfirmAction`, `BottomNav` | client.tsx | interaktive Bausteine |
| `ProductCard` | product-card.tsx | Karte in der Übersicht |
| `Logo`, `LogoMark` | logo.tsx | Marke |

## Barrierefreiheit

- Sichtbarer Fokus (3px Petrol) auf allen Elementen. Dazu ein Link «Zum Inhalt springen».
- Meldungen werden über `aria-live` vorgelesen.
- Der Ampel-Balken ist dekorativ (`aria-hidden`). Der Status steht immer zusätzlich als Text da.
- `prefers-reduced-motion` schaltet Animationen ab. Dark Mode folgt dem System.
- Sprache `de-CH`. Alle Texte liegen in `src/lib/i18n/de-CH.ts` (ohne ß).

## Texte

Kurz, direkt, in der Du-Form. Knöpfe sagen, was passiert («+ 1 Packung erfassen», «Bestand speichern»).
Benachrichtigungen enthalten nie Produktnamen oder Mengen.
