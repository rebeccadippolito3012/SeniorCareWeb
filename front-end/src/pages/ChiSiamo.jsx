// ============================================================
// ChiSiamo.jsx — Pagina "Chi Siamo"
// Layout: 3 cerchi grandi a sinistra | testo a destra
// Usa CSS Grid per stabilità invece di position absolute
// ============================================================

// NavbarAdattiva cambia i propri link in base al tipo di utente loggato
import NavbarAdattiva from "../components/NavbarAdattiva";
// Footer comune a tutte le pagine
import Footer from "../components/Footer";

function ChiSiamo() {
  return (
    // Wrapper principale — sfondo verde chiaro, altezza minima schermo intero
    // flex flex-col = colonna: navbar → contenuto → footer
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">

      {/* Barra di navigazione in cima — si adatta in base al ruolo utente */}
      <NavbarAdattiva />

      {/* main flex-1 = occupa tutto lo spazio verticale rimasto tra navbar e footer */}
      <main className="flex-1 flex flex-col items-center px-10 py-16 gap-16">

        {/* ══ SEZIONE PRINCIPALE: cerchi + testo ══ */}
        <section
          style={{
            width: "100%",
            maxWidth: "1100px",       // limite larghezza per non diventare troppo largo su schermi grandi
            display: "grid",
            gridTemplateColumns: "1fr 1fr", // due colonne uguali: sinistra (cerchi) e destra (testo)
            alignItems: "center",           // allinea verticalmente al centro il contenuto delle due colonne
            gap: "60px",                    // spazio tra le due colonne
          }}
        >

          {/* ── COLONNA SINISTRA: 3 cerchi sovrapposti ── */}
          {/* position: relative sul contenitore è NECESSARIO perché i figli usano position: absolute
              Gli elementi absolute si posizionano rispetto al primo antenato con position != static */}
          <div style={{ position: "relative", height: "500px", width: "100%" }}>

            {/* ── Cerchio 1: Artigiano (alto sinistra) ── */}
            <div style={{
              width: "260px",
              height: "260px",
              borderRadius: "50%",          // rende il div un cerchio perfetto
              overflow: "hidden",           // fa sì che l'immagine interna venga ritagliata a cerchio
              border: "5px solid #e8a020",  // bordo dorato/arancio per effetto decorativo
              boxShadow: "0 8px 24px rgba(0,0,0,0.18)", // ombra per profondità
              position: "absolute",
              top: "0px",
              left: "0px",
              zIndex: 1,                    // z-index più basso: questo cerchio sta "sotto" agli altri
            }}>
              {/* objectFit: "cover" = l'immagine riempie il cerchio senza deformarsi,
                  eventualmente tagliando i bordi */}
              <img src="/artigiano.png" alt="Artigiano" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>

            {/* ── Cerchio 2: Medico (alto destra, leggermente sovrapposto al primo) ── */}
            <div style={{
              width: "240px",
              height: "240px",
              borderRadius: "50%",
              overflow: "hidden",
              border: "5px solid #e8a020",
              boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
              position: "absolute",
              top: "20px",    // leggermente più in basso rispetto al cerchio 1
              left: "180px",  // spostato a destra così si sovrappone parzialmente al cerchio 1
              zIndex: 2,      // z-index medio: sta sopra al cerchio 1 ma sotto al cerchio 3
            }}>
              <img src="/medico.png" alt="Medico" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>

            {/* ── Cerchio 3: Badante (basso centro, in primo piano) ── */}
            <div style={{
              width: "250px",
              height: "250px",
              borderRadius: "50%",
              overflow: "hidden",
              border: "5px solid #e8a020",
              boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
              position: "absolute",
              top: "210px",  // posizionato nella metà inferiore del contenitore
              left: "80px",  // centrato rispetto agli altri due
              zIndex: 3,     // z-index più alto: sta visivamente davanti a tutti gli altri cerchi
            }}>
              {/* objectPosition: "top center" = l'immagine viene ancorata in alto
                  utile quando il soggetto (la badante) è nella parte alta della foto */}
              <img src="/badante.png" alt="Badante" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }} />
            </div>

          </div>

          {/* ── COLONNA DESTRA: testo descrittivo ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

            {/* Titolo sezione con emoji decorativa */}
            <h1 style={{ fontSize: "2.5rem", fontWeight: "700", color: "#3a6b3a", margin: 0 }}>
              👥 Chi siamo
            </h1>

            {/* Tre paragrafi di presentazione — lineHeight: 1.8 migliora la leggibilità del testo lungo */}
            <p style={{ fontSize: "1.1rem", lineHeight: "1.8", color: "#4b5563", margin: 0 }}>
              Senior Care è la piattaforma dedicata a migliorare la qualità della vita degli
              anziani e delle loro famiglie. La nostra missione è offrire servizi affidabili
              e personalizzati per ogni esigenza quotidiana, garantendo sicurezza e semplicità.
            </p>

            <p style={{ fontSize: "1.1rem", lineHeight: "1.8", color: "#4b5563", margin: 0 }}>
              Lavoriamo con passione per connettere le famiglie ai migliori professionisti,
              assicurando standard elevati e un approccio umano ed empatico.
            </p>

            <p style={{ fontSize: "1.1rem", lineHeight: "1.8", color: "#4b5563", margin: 0 }}>
              Con trasparenza e tecnologia, rendiamo l'accesso ai servizi facile e intuitivo,
              aiutandoti a vivere con serenità.
            </p>

          </div>

        </section>

        {/* ══ BOX MISSIONE ══ */}
        {/* Sezione a larghezza piena (sotto la griglia) con sfondo verde più scuro */}
        <section style={{ width: "100%", maxWidth: "1100px" }}>
          <div style={{
            backgroundColor: "#d4ecd4",           // verde menta, più intenso dello sfondo pagina
            border: "2px solid #7ab87a",           // bordo verde per separarlo visivamente
            borderRadius: "16px",                  // angoli arrotondati
            padding: "3rem 4rem",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            boxShadow: "0 4px 16px rgba(0,0,0,0.08)", // ombra leggera per profondità
          }}>
            <h2 style={{ fontSize: "2rem", fontWeight: "700", color: "#3a6b3a", margin: 0 }}>
              💙 La nostra missione
            </h2>
            <p style={{ fontSize: "1.1rem", lineHeight: "1.8", color: "#374151", margin: 0 }}>
              Senior Care nasce con l'obiettivo di semplificare la vita quotidiana degli anziani
              e dei loro caregiver, offrendo un unico punto di accesso a servizi essenziali,
              affidabili e facilmente raggiungibili.
            </p>
            <p style={{ fontSize: "1.1rem", lineHeight: "1.8", color: "#374151", margin: 0 }}>
              Crediamo in un futuro in cui la tecnologia possa migliorare l'autonomia, la sicurezza
              e la qualità della vita, rendendo ogni servizio più vicino alle persone.
            </p>
          </div>
        </section>

      </main>

      {/* Footer comune — rimane sempre in fondo grazie a flex-1 su main */}
      <Footer />

    </div>
  );
}

export default ChiSiamo;
