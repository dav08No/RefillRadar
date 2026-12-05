export const metadata = { title: "Impressum" };

// VORLAGE – Platzhalter [ … ] ersetzen.
export default function ImprintPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Impressum</h1>
      <p>
        RefillRadar
        <br />
        [Vorname Nachname]
        <br />
        [Strasse Nr.]
        <br />
        [PLZ Ort], Schweiz
      </p>
      <p>E-Mail: [E-Mail-Adresse]</p>
      <h2>Haftungsausschluss</h2>
      <p>
        RefillRadar ist eine Erinnerungshilfe und ersetzt keine ärztliche oder pharmazeutische Beratung. Die berechneten
        Bestände sind Schätzungen auf Basis deiner Angaben. Prüfe wichtige Vorräte regelmässig selbst.
      </p>
    </>
  );
}
