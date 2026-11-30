export const metadata = { title: "Impressum", robots: { index: false } };
export default function Page() {
  return (
    <main className="form">
      <h1>Impressum</h1>
      <div className="notice warn" style={{ marginTop: 24 }}><p>Diese Seite wird vor dem offiziellen Launch mit den Pflichtangaben ergänzt (nach § 5 DDG: Name, Anschrift, Kontakt).</p></div>
    </main>
  );
}
