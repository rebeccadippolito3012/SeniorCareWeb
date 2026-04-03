// ============================================================
// ChiSiamo.jsx — Pagina "Chi Siamo"
// Layout: 3 cerchi grandi a sinistra | testo a destra
// Usa CSS grid per stabilità invece di position absolute
// ============================================================

import NavbarAdattiva from "../components/NavbarAdattiva";
import Footer from "../components/Footer";

function ChiSiamo() {
  return (
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">

      <NavbarAdattiva />

      <main className="flex-1 flex flex-col items-center px-10 py-16 gap-16">

        {/* ══ SEZIONE PRINCIPALE ══ */}
        <section
          style={{
            width: "100%",
            maxWidth: "1100px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            alignItems: "center",
            gap: "60px",
          }}
        >

          {/* ── COLONNA SINISTRA: 3 cerchi sovrapposti ── */}
          <div style={{ position: "relative", height: "500px", width: "100%" }}>

            {/* Cerchio alto sinistra — artigiano */}
            <div style={{
              width: "260px",
              height: "260px",
              borderRadius: "50%",
              overflow: "hidden",
              border: "5px solid #e8a020",
              boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
              position: "absolute",
              top: "0px",
              left: "0px",
              zIndex: 1,
            }}>
              <img src="/artigiano.png" alt="Artigiano" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>

            {/* Cerchio alto destra — medico */}
            <div style={{
              width: "240px",
              height: "240px",
              borderRadius: "50%",
              overflow: "hidden",
              border: "5px solid #e8a020",
              boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
              position: "absolute",
              top: "20px",
              left: "180px",
              zIndex: 2,
            }}>
              <img src="/medico.png" alt="Medico" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>

            {/* Cerchio basso centro — badante */}
            <div style={{
              width: "250px",
              height: "250px",
              borderRadius: "50%",
              overflow: "hidden",
              border: "5px solid #e8a020",
              boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
              position: "absolute",
              top: "210px",
              left: "80px",
              zIndex: 3,
            }}>
              <img src="/badante.png" alt="Badante" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }} />
            </div>

          </div>

          {/* ── COLONNA DESTRA: testo ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

            <h1 style={{ fontSize: "2.5rem", fontWeight: "700", color: "#3a6b3a", margin: 0 }}>
              👥 Chi siamo
            </h1>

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
        <section style={{ width: "100%", maxWidth: "1100px" }}>
          <div style={{
            backgroundColor: "#d4ecd4",
            border: "2px solid #7ab87a",
            borderRadius: "16px",
            padding: "3rem 4rem",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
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

      <Footer />

    </div>
  );
}

export default ChiSiamo;
