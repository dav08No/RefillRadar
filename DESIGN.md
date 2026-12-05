# RefillRadar – Designsystem

**Leitidee:** Ein ruhiges Instrument, das nur dann laut wird, wenn es nötig ist.
Die Oberfläche bleibt in kühlen Neutraltönen. Die Ampel ist die einzige laute Farbe.
Eine Information wird nie nur über die Farbe vermittelt: Jede Stufe hat eine eigene Form, eine Farbe und ein Wort.

Quelle der Wahrheit: `src/app/globals.css` (Tokens) und `src/components/ui.tsx` (Bausteine).

## Marke

- **Name:** RefillRadar. Er ist bewusst neutral und erscheint auf dem Sperrbildschirm, ohne auf Gesundheit hinzuweisen.
- **Bildmarke:** ein Radar mit zwei Ringen, einem Sweep und einem gelben «Ping». Der Ping steht für ein Produkt, das gleich auffällt.
- **Wortmarke:** «Refill» in Tinte, «Radar» in Signalblau, gesetzt in Space Grotesk Bold.
- **Claim:** «Rechtzeitig nachbestellen.»

## Farben

| Token | Hell | Dunkel | Rolle |
|---|---|---|---|
| `bg` | #f2f4f7 | #0b0f17 | Seitenhintergrund |
| `surface` | #ffffff | #141a25 | Karten, Eingabefelder |
| `surface-2` | #e8ebf1 | #1d2431 | Stepper-Knöpfe, Notizen |
| `ink` | #10172a | #edf0f6 | Text |
| `ink-2` | #4b5468 | #a7afbf | Sekundärtext (≥ 7:1 auf surface) |
| `line` | #d5dae3 | #2a3242 | Rahmen |
| `accent` | #2440b8 | #93a8ff | Marke, Primärknöpfe, Fokus |
| `accent-soft` | #e4e9fb | #1e2748 | ausgewählte Optionen |

### Ampel

| Stufe | Bedeutung | Symbol | Wort | Text / Hintergrund / Balken (hell) |
|---|---|---|---|---|
| `low` | ≤ 7 Tage bzw. ≤ Grenze Packungen | Dreieck mit ! | Knapp | #b42318 / #fdecea / #d92d20 |
| `warn` | 8–14 Tage bzw. Grenze + 1 | Uhr | Bald | #7a4300 / #fff2d1 / #e8a317 |
| `ok` | > 14 Tage | Haken | Genug | #136b3a / #e2f3e8 / #1f9d55 |
| `idle` | kein fester Verbrauch | Strich | Kein Verbrauch | #4b5468 / #e8ebf1 / #9aa3b5 |

Text auf Ampel-Hintergrund erreicht mindestens WCAG AA (4.5:1), in beiden Themes.

## Typografie

- **Text:** Atkinson Hyperlegible Next. Das Braille Institute hat sie für Menschen mit Sehbeeinträchtigung entwickelt. Sie unterscheidet Zeichen wie 1, l und I eindeutig.
- **Titel und Zahlen:** Space Grotesk, mit `tabular-nums` für Zahlen (Klasse `.num`).
- Grundgrösse 17px. Hauptzahl auf Karten 30px, auf der Detailseite 48px.
- Keine Schrift unter 14px.

## Form & Raum

- Radius: Karten `1.25rem`, Bedienelemente `0.875rem`, Badges rund.
- Abstände über `gap` (4 / 12 / 16 / 24px). Seitenrand mindestens 16px plus Safe Area.
- Maximale Inhaltsbreite: 36rem (`max-w-xl`). Die App ist ein Telefonwerkzeug und wird auf dem Desktop zentriert.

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

- Sichtbarer Fokus (3px Signalblau) auf allen Elementen. Dazu ein Link «Zum Inhalt springen».
- Meldungen werden über `aria-live` vorgelesen.
- Der Ampel-Balken ist dekorativ (`aria-hidden`). Der Status steht immer zusätzlich als Text da.
- `prefers-reduced-motion` schaltet Animationen ab. Dark Mode folgt dem System.
- Sprache `de-CH`. Alle Texte liegen in `src/lib/i18n/de-CH.ts` (ohne ß).

## Texte

Kurz, direkt, in der Du-Form. Knöpfe sagen, was passiert («+ 1 Packung erfassen», «Bestand speichern»).
Benachrichtigungen enthalten nie Produktnamen oder Mengen.
