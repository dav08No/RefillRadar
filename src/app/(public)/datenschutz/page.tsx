export const metadata = { title: "Datenschutz" };

// VORLAGE – vor einer öffentlichen Nutzung rechtlich prüfen lassen und Platzhalter [ … ] ersetzen.
export default function PrivacyPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Datenschutzerklärung</h1>
      <p className="text-ink-2">Stand: [Datum]. Gilt nach dem Schweizer Datenschutzgesetz (DSG) und, soweit anwendbar, der DSGVO.</p>

      <h2>Verantwortlich</h2>
      <p>[Name, Adresse, E-Mail]</p>

      <h2>Welche Daten wir bearbeiten</h2>
      <ul>
        <li>Konto: E-Mail-Adresse und Passwort (verschlüsselt gespeichert).</li>
        <li>Deine Einträge: Produkte, Bestände, Verbrauch, Bezugsquellen, Notizen und deren Verlauf. Diese Angaben können Rückschlüsse auf deine Gesundheit zulassen und gelten als besonders schützenswert.</li>
        <li>Benachrichtigungen: technische Push-Adresse deines Geräts und die gewünschte E-Mail-Adresse.</li>
      </ul>

      <h2>Zweck</h2>
      <p>Ausschliesslich, um dir anzuzeigen, wie lange deine Produkte reichen, und dich zu erinnern, wenn du nachbestellen musst. Keine Werbung, kein Tracking, keine Analyse-Tools, kein Verkauf von Daten.</p>

      <h2>Wo die Daten liegen</h2>
      <ul>
        <li>Datenbank und Login: Supabase, Rechenzentrum in Zürich (Schweiz).</li>
        <li>Webanwendung: Vercel Inc. (Auslieferung der Seiten; es werden keine Gesundheitsdaten in Logs geschrieben).</li>
        <li>E-Mail-Versand: Resend. Die E-Mails enthalten keine Produktnamen oder Mengen.</li>
        <li>Push-Nachrichten laufen über den Push-Dienst deines Browsers (z.B. Apple, Google, Mozilla). Sie enthalten keine Produktnamen oder Mengen.</li>
      </ul>

      <h2>Schutz</h2>
      <p>Verschlüsselte Übertragung (HTTPS). Jede Zeile in der Datenbank ist per Row Level Security an dein Konto gebunden, sodass nur du sie lesen kannst.</p>

      <h2>Deine Rechte</h2>
      <p>Du kannst in den Einstellungen jederzeit alle Daten herunterladen und dein Konto mit allen Daten endgültig löschen. Für Fragen: [E-Mail].</p>
    </>
  );
}
