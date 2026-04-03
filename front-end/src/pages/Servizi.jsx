// ============================================================
// Servizi.jsx — Pagina risultati ricerca servizi
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ricercaServizi } from "../api/authApi";

const categoriaColore = (cat) => {
  const mappa = {
    badante:        { bg: "#fef3c7", text: "#92400e" },
    medico:         { bg: "#dbeafe", text: "#1e40af" },
    infermiere:     { bg: "#e0f2fe", text: "#0369a1" },
    fisioterapista: { bg: "#f3e8ff", text: "#7e22ce" },
    artigiano:      { bg: "#fce7f3", text: "#9d174d" },
    pulizie:        { bg: "#dcfce7", text: "#166534" },
  };
  return mappa[cat?.toLowerCase()] || { bg: "#f1f5f9", text: "#475569" };
};

function Servizi() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const cercaParam = searchParams.get("cerca") || "";

  const [risultati, setRisultati]                     = useState([]);
  const [caricamento, setCaricamento]                 = useState(false);
  const [errore, setErrore]                           = useState(null);
  const [testoInput, setTestoInput]                   = useState(cercaParam);
  const [servizioSelezionato, setServizioSelezionato] = useState(null);

  useEffect(() => {
    setTestoInput(cercaParam);
    setServizioSelezionato(null);
    if (cercaParam.trim()) {
      lanciaRicerca(cercaParam);
    } else {
      setRisultati([]);
    }
  }, [cercaParam]);

  const lanciaRicerca = async (testo) => {
    setCaricamento(true);
    setErrore(null);
    try {
      const data = await ricercaServizi(testo);
      setRisultati(data);
    } catch {
      setErrore("Errore durante la ricerca. Riprova.");
      setRisultati([]);
    } finally {
      setCaricamento(false);
    }
  };

  const handleRicercaInterna = (e) => {
    if (e.key === "Enter" && testoInput.trim()) {
      setServizioSelezionato(null);
      setSearchParams({ cerca: testoInput.trim() });
    }
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8faf5", display: "flex", flexDirection: "column" }}>
      <Navbar />

      <main style={{ flex: 1, padding: "2.5rem 1.5rem", maxWidth: "1200px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>

        {/* ── HEADER ── */}
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: "800", color: "#1a2e1a", margin: "0 0 0.25rem 0" }}>
            Risultati ricerca
          </h1>
          {cercaParam && (
            <p style={{ color: "#6b7280", fontSize: "0.9rem", margin: 0 }}>
              {caricamento ? "Ricerca in corso..." : `${risultati.length} risultat${risultati.length === 1 ? "o" : "i"} per `}
              {!caricamento && <strong style={{ color: "#1a2e1a" }}>"{cercaParam}"</strong>}
            </p>
          )}
        </div>

        {/* ── BARRA RICERCA INTERNA ── */}
        <div style={{ marginBottom: "2rem", maxWidth: "480px" }}>
          <div style={{
            display: "flex", alignItems: "center",
            border: "2px solid #d1d5db", borderRadius: "999px",
            padding: "0.5rem 1rem", backgroundColor: "white",
            boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
          }}>
            <span style={{ marginRight: "0.5rem", fontSize: "1rem" }}>🔍</span>
            <input
              type="text"
              value={testoInput}
              onChange={(e) => setTestoInput(e.target.value)}
              onKeyDown={handleRicercaInterna}
              placeholder="Cerca per nome o categoria..."
              style={{ flex: 1, border: "none", outline: "none", fontSize: "0.9rem", color: "#374151", backgroundColor: "transparent" }}
            />
            {testoInput && (
              <button
                onClick={() => { setTestoInput(""); setSearchParams({}); setRisultati([]); setServizioSelezionato(null); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: "1.1rem", padding: "0 0.25rem" }}
              >×</button>
            )}
          </div>
          <p style={{ fontSize: "0.75rem", color: "#9ca3af", marginTop: "0.4rem", paddingLeft: "1rem" }}>
            Premi Invio per cercare
          </p>
        </div>

        {/* ── STATI ── */}
        {caricamento && (
          <div style={{ textAlign: "center", padding: "4rem", color: "#9ca3af" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>⏳</div>
            <p style={{ fontWeight: "500" }}>Ricerca in corso...</p>
          </div>
        )}

        {errore && (
          <div style={{ padding: "1rem 1.25rem", borderRadius: "10px", backgroundColor: "#fee2e2", color: "#991b1b", border: "1px solid #fecaca", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
            ✕ {errore}
          </div>
        )}

        {!caricamento && !errore && cercaParam && risultati.length === 0 && (
          <div style={{ textAlign: "center", padding: "4rem 2rem", color: "#6b7280" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔎</div>
            <p style={{ fontSize: "1.1rem", fontWeight: "600", color: "#374151", marginBottom: "0.5rem" }}>Nessun risultato trovato</p>
            <p style={{ fontSize: "0.875rem" }}>Prova con un termine diverso, come "badante" o "fisioterapista"</p>
          </div>
        )}

        {!caricamento && !cercaParam && (
          <div style={{ textAlign: "center", padding: "4rem 2rem", color: "#6b7280" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔍</div>
            <p style={{ fontSize: "1.1rem", fontWeight: "600", color: "#374151", marginBottom: "0.5rem" }}>Cerca un servizio</p>
            <p style={{ fontSize: "0.875rem" }}>Usa la barra di ricerca per trovare servizi per nome o categoria</p>
          </div>
        )}

        {/* ── GRIGLIA + PANNELLO DETTAGLIO ── */}
        {!caricamento && risultati.length > 0 && (
          <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>

            {/* Griglia card */}
            <div style={{
              flex: servizioSelezionato ? "0 0 52%" : "1",
              display: "grid",
              gridTemplateColumns: servizioSelezionato ? "1fr" : "repeat(auto-fill, minmax(300px, 1fr))",
              gap: "1.25rem",
            }}>
              {risultati.map((s) => {
                const colori = categoriaColore(s.categoria);
                const selezionato = servizioSelezionato?.codServizio === s.codServizio;
                return (
                  <div
                    key={s.codServizio}
                    onClick={() => setServizioSelezionato(selezionato ? null : s)}
                    style={{
                      backgroundColor: "white", borderRadius: "14px", padding: "1.25rem",
                      border: selezionato ? "2px solid #2d6a2d" : "2px solid #e5e7eb",
                      boxShadow: selezionato ? "0 4px 16px rgba(45,106,45,0.15)" : "0 1px 4px rgba(0,0,0,0.06)",
                      transition: "all 0.2s", display: "flex", flexDirection: "column", gap: "0.6rem", cursor: "pointer",
                    }}
                    onMouseOver={(e) => {
                      if (!selezionato) { e.currentTarget.style.border = "2px solid #86b886"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.1)"; e.currentTarget.style.transform = "translateY(-2px)"; }
                    }}
                    onMouseOut={(e) => {
                      if (!selezionato) { e.currentTarget.style.border = "2px solid #e5e7eb"; e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.06)"; e.currentTarget.style.transform = "translateY(0)"; }
                    }}
                  >
                    <span style={{
                      display: "inline-block", backgroundColor: colori.bg, color: colori.text,
                      fontSize: "0.7rem", fontWeight: "700", padding: "0.2rem 0.65rem",
                      borderRadius: "999px", textTransform: "uppercase", letterSpacing: "0.05em", alignSelf: "flex-start",
                    }}>
                      {s.categoria}
                    </span>
                    <h3 style={{ fontSize: "1rem", fontWeight: "800", color: "#111827", margin: 0, lineHeight: "1.3" }}>
                      {s.nomeServizio}
                    </h3>
                    <p style={{ fontSize: "0.8rem", color: "#6b7280", margin: 0 }}>📍 {s.cittaErogazione}</p>
                    <div style={{ height: "1px", backgroundColor: "#f3f4f6" }} />
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "1.1rem", fontWeight: "800", color: "#2d6a2d" }}>
                        €{s.tariffaBase}<span style={{ fontSize: "0.75rem", fontWeight: "500", color: "#6b7280" }}>/ora</span>
                      </span>
                      <span style={{ fontSize: "0.75rem", color: "#9ca3af", backgroundColor: "#f9fafb", padding: "0.2rem 0.6rem", borderRadius: "6px" }}>
                        ⏱ {s.durataStimata} min
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ══ PANNELLO DETTAGLIO ══ */}
            {servizioSelezionato && (
              <div style={{
                flex: "0 0 45%", backgroundColor: "white", borderRadius: "16px",
                padding: "2rem", border: "2px solid #e5e7eb",
                boxShadow: "0 4px 20px rgba(0,0,0,0.07)",
                display: "flex", flexDirection: "column", gap: "1.25rem",
                position: "sticky", top: "1rem",
              }}>

                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <span style={{
                      display: "inline-block",
                      backgroundColor: categoriaColore(servizioSelezionato.categoria).bg,
                      color: categoriaColore(servizioSelezionato.categoria).text,
                      fontSize: "0.7rem", fontWeight: "700", padding: "0.2rem 0.6rem",
                      borderRadius: "999px", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem",
                    }}>
                      {servizioSelezionato.categoria}
                    </span>
                    <h2 style={{ fontSize: "1.4rem", fontWeight: "800", color: "#111827", margin: 0, lineHeight: "1.2" }}>
                      {servizioSelezionato.nomeServizio}
                    </h2>
                  </div>
                  <button
                    onClick={() => setServizioSelezionato(null)}
                    style={{
                      background: "#f3f4f6", border: "none", borderRadius: "8px",
                      width: "32px", height: "32px", cursor: "pointer",
                      fontSize: "1rem", color: "#6b7280", flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >×</button>
                </div>

                {/* Chips */}
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                  <div style={{ backgroundColor: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "10px", padding: "0.5rem 0.875rem" }}>
                    <div style={{ fontSize: "0.7rem", color: "#6b7280", fontWeight: "600", marginBottom: "0.1rem" }}>TARIFFA</div>
                    <div style={{ fontSize: "1.1rem", fontWeight: "800", color: "#2d6a2d" }}>€{servizioSelezionato.tariffaBase}/ora</div>
                  </div>
                  <div style={{ backgroundColor: "#f8faff", border: "1px solid #dbeafe", borderRadius: "10px", padding: "0.5rem 0.875rem" }}>
                    <div style={{ fontSize: "0.7rem", color: "#6b7280", fontWeight: "600", marginBottom: "0.1rem" }}>DURATA</div>
                    <div style={{ fontSize: "1.1rem", fontWeight: "800", color: "#1e40af" }}>{servizioSelezionato.durataStimata} min</div>
                  </div>
                  <div style={{ backgroundColor: "#fefce8", border: "1px solid #fef08a", borderRadius: "10px", padding: "0.5rem 0.875rem" }}>
                    <div style={{ fontSize: "0.7rem", color: "#6b7280", fontWeight: "600", marginBottom: "0.1rem" }}>CITTÀ</div>
                    <div style={{ fontSize: "1rem", fontWeight: "700", color: "#92400e" }}>{servizioSelezionato.cittaErogazione}</div>
                  </div>
                </div>

                {/* Descrizione */}
                <div>
                  <p style={{ fontSize: "0.75rem", fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>
                    Descrizione
                  </p>
                  <p style={{ fontSize: "0.9rem", color: "#374151", lineHeight: "1.7", backgroundColor: "#f9fafb", borderRadius: "10px", padding: "1rem", margin: 0 }}>
                    {servizioSelezionato.descrizione}
                  </p>
                </div>

                <div style={{ height: "1px", backgroundColor: "#f3f4f6" }} />

                {/* Fornitore */}
                <div>
                  <p style={{ fontSize: "0.75rem", fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
                    Fornitore
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div style={{ width: "42px", height: "42px", borderRadius: "999px", backgroundColor: "#e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="24" height="24" fill="none">
                        <circle cx="16" cy="11" r="5" fill="#9ca3af" />
                        <path d="M6 28 C6 21 10 18 16 18 C22 18 26 21 26 28" fill="#9ca3af" />
                      </svg>
                    </div>
                    <div>
                      <p style={{ fontSize: "0.95rem", fontWeight: "700", color: "#374151", margin: 0 }}>
                        {servizioSelezionato.nomeFornitore} {servizioSelezionato.cognomeFornitore}
                      </p>
                      <p style={{ fontSize: "0.8rem", color: "#9ca3af", margin: "0.1rem 0 0 0" }}>
                        {servizioSelezionato.emailFornitore}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottone contatta */}
                {servizioSelezionato.telefonoFornitore && (
                  <a
                    href={`tel:${servizioSelezionato.telefonoFornitore}`}
                    style={{
                      display: "block", textAlign: "center", backgroundColor: "#2d6a2d", color: "white",
                      borderRadius: "10px", padding: "0.75rem", fontWeight: "700", fontSize: "0.9rem",
                      textDecoration: "none", transition: "background-color 0.2s",
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#1f4d1f"}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#2d6a2d"}
                  >
                    📞 Contatta fornitore
                  </a>
                )}

              </div>
            )}
          </div>
        )}

      </main>
      <Footer />
    </div>
  );
}

export default Servizi;
