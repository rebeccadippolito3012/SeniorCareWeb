// ============================================================
// TuttiServizi.jsx — Catalogo completo dei servizi
// ============================================================

import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getTuttiServizi, filtraServizi, getServiziOrdinati } from "../api/authApi";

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

const labelStyle = {
  fontSize: "0.78rem", fontWeight: "700", color: "#374151",
  display: "block", marginBottom: "0.35rem",
  textTransform: "uppercase", letterSpacing: "0.04em",
};

const inputStyle = {
  width: "100%", padding: "0.55rem 0.75rem",
  border: "1.5px solid #d1d5db", borderRadius: "8px",
  fontSize: "0.875rem", color: "#374151",
  backgroundColor: "white", outline: "none",
  boxSizing: "border-box",
};

function TuttiServizi() {
  const [servizi, setServizi]                         = useState([]);
  const [caricamento, setCaricamento]                 = useState(true);
  const [errore, setErrore]                           = useState(null);
  const [modalita, setModalita]                       = useState("tutti");
  const [servizioSelezionato, setServizioSelezionato] = useState(null);

  const [ricCategoria, setRicCategoria]   = useState("");
  const [ricCitta, setRicCitta]           = useState("");
  const [ricTariffaMax, setRicTariffaMax] = useState("");

  const [ordinaPer, setOrdinaPer] = useState("tariffa");
  const [direzione, setDirezione] = useState("ASC");

  useEffect(() => { caricaTutti(); }, []);

  const caricaTutti = async () => {
    setCaricamento(true);
    setErrore(null);
    try {
      const data = await getTuttiServizi();
      setServizi(data);
      setModalita("tutti");
    } catch {
      setErrore("Errore nel caricamento dei servizi. Riprova.");
    } finally {
      setCaricamento(false);
    }
  };

  const applicaRicerca = async () => {
    setCaricamento(true);
    setErrore(null);
    setOrdinaPer("tariffa");
    setDirezione("ASC");
    setServizioSelezionato(null);
    try {
      const data = await filtraServizi({
        categoria: ricCategoria.trim() || undefined,
        citta: ricCitta.trim() || undefined,
        tariffaMax: ricTariffaMax ? parseFloat(ricTariffaMax) : undefined,
      });
      setServizi(data);
      setModalita("ricerca");
    } catch {
      setErrore("Errore nella ricerca. Riprova.");
    } finally {
      setCaricamento(false);
    }
  };

  const resetRicerca = () => {
    setRicCategoria(""); setRicCitta(""); setRicTariffaMax("");
    setErrore(null); setServizioSelezionato(null);
    caricaTutti();
  };

  const applicaOrdinamento = async (nuovoOrdine, nuovaDirezione) => {
    setCaricamento(true);
    setErrore(null);
    setRicCategoria(""); setRicCitta(""); setRicTariffaMax("");
    setServizioSelezionato(null);
    try {
      const data = await getServiziOrdinati(nuovoOrdine, nuovaDirezione);
      setServizi(data);
      setModalita("ordinamento");
    } catch {
      setErrore("Errore nell'ordinamento. Riprova.");
    } finally {
      setCaricamento(false);
    }
  };

  const handleOrdinaPer = (valore) => { setOrdinaPer(valore); applicaOrdinamento(valore, direzione); };
  const handleDirezione  = (valore) => { setDirezione(valore); applicaOrdinamento(ordinaPer, valore); };

  const labelModalita = { tutti: "Tutti i servizi", ricerca: "Risultati ricerca", ordinamento: "Servizi ordinati" }[modalita];

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8faf5", display: "flex", flexDirection: "column" }}>
      <Navbar />
      <main style={{ flex: 1, padding: "2rem 1.5rem", maxWidth: "1300px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>

        {/* ══ BARRA RICERCA ══ */}
        <div style={{
          backgroundColor: "white", borderRadius: "14px",
          border: modalita === "ricerca" ? "2px solid #2d6a2d" : "2px solid #e5e7eb",
          padding: "1.25rem 1.5rem", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", marginBottom: "1.75rem",
        }}>
          <p style={{ fontSize: "0.8rem", fontWeight: "700", color: "#6b7280", margin: "0 0 0.85rem 0", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            🔍 Cerca servizi
          </p>
          <div style={{ display: "flex", gap: "1rem", alignItems: "flex-end", flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 160px" }}>
              <label style={labelStyle}>Categoria</label>
              <input type="text" value={ricCategoria} onChange={(e) => setRicCategoria(e.target.value)}
                placeholder="Es. medico, badante..." onKeyDown={(e) => e.key === "Enter" && applicaRicerca()} style={inputStyle} />
            </div>
            <div style={{ flex: "1 1 160px" }}>
              <label style={labelStyle}>Città</label>
              <input type="text" value={ricCitta} onChange={(e) => setRicCitta(e.target.value)}
                placeholder="Es. Roma, Milano..." onKeyDown={(e) => e.key === "Enter" && applicaRicerca()} style={inputStyle} />
            </div>
            <div style={{ flex: "1 1 140px" }}>
              <label style={labelStyle}>Tariffa max (€/ora)</label>
              <input type="number" value={ricTariffaMax} onChange={(e) => setRicTariffaMax(e.target.value)}
                placeholder="Es. 30" min="0" style={inputStyle} />
            </div>
            <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
              <button onClick={applicaRicerca}
                style={{ padding: "0.6rem 1.25rem", backgroundColor: "#2d6a2d", color: "white", border: "none", borderRadius: "10px", fontWeight: "700", fontSize: "0.875rem", cursor: "pointer" }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#1f4d1f"}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#2d6a2d"}>
                Cerca
              </button>
              {(ricCategoria || ricCitta || ricTariffaMax || modalita === "ricerca") && (
                <button onClick={resetRicerca}
                  style={{ padding: "0.6rem 1rem", backgroundColor: "transparent", color: "#6b7280", border: "1.5px solid #d1d5db", borderRadius: "10px", fontWeight: "600", fontSize: "0.875rem", cursor: "pointer" }}>
                  Reset
                </button>
              )}
            </div>
          </div>
          {errore && (
            <div style={{ marginTop: "0.85rem", padding: "0.75rem 1rem", backgroundColor: "#fee2e2", color: "#991b1b", borderRadius: "8px", fontSize: "0.825rem", border: "1px solid #fecaca" }}>
              ✕ {errore}
            </div>
          )}
        </div>

        {/* ══ INTESTAZIONE ══ */}
        <div style={{ marginBottom: "1.25rem" }}>
          <h1 style={{ fontSize: "1.6rem", fontWeight: "800", color: "#1a2e1a", margin: "0 0 0.2rem 0" }}>{labelModalita}</h1>
          <p style={{ color: "#6b7280", fontSize: "0.9rem", margin: 0 }}>
            {caricamento ? "Caricamento in corso..." : `${servizi.length} serviz${servizi.length === 1 ? "io" : "i"} trovati`}
          </p>
        </div>

        <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>

          {/* ══ SIDEBAR ORDINAMENTO ══ */}
          <aside style={{
            width: "210px", flexShrink: 0, backgroundColor: "white", borderRadius: "14px",
            border: modalita === "ordinamento" ? "2px solid #2d6a2d" : "2px solid #e5e7eb",
            padding: "1.25rem", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", position: "sticky", top: "90px",
          }}>
            <h2 style={{ fontSize: "0.95rem", fontWeight: "800", color: "#1a2e1a", margin: "0 0 0.85rem 0" }}>↕ Ordina per</h2>
            {[
              { valore: "tariffa", etichetta: "💰 Tariffa" },
              { valore: "categoria", etichetta: "🏷 Categoria" },
              { valore: "durata", etichetta: "⏱ Durata" },
            ].map((opz) => {
              const attivo = modalita === "ordinamento" && ordinaPer === opz.valore;
              return (
                <button key={opz.valore} onClick={() => handleOrdinaPer(opz.valore)} style={{
                  display: "block", width: "100%", textAlign: "left", padding: "0.55rem 0.75rem", marginBottom: "0.35rem",
                  borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "0.875rem",
                  fontWeight: attivo ? "700" : "500", backgroundColor: attivo ? "#e8f5e8" : "transparent", color: attivo ? "#2d6a2d" : "#6b7280",
                }}>
                  {opz.etichetta}
                </button>
              );
            })}
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.85rem" }}>
              {["ASC", "DESC"].map((dir) => {
                const attivo = modalita === "ordinamento" && direzione === dir;
                return (
                  <button key={dir} onClick={() => handleDirezione(dir)} style={{
                    flex: 1, padding: "0.4rem", borderRadius: "8px",
                    border: `1.5px solid ${attivo ? "#2d6a2d" : "#d1d5db"}`,
                    backgroundColor: attivo ? "#2d6a2d" : "white",
                    color: attivo ? "white" : "#6b7280", fontWeight: "700", fontSize: "0.78rem", cursor: "pointer",
                  }}>
                    {dir === "ASC" ? "▲ Asc" : "▼ Desc"}
                  </button>
                );
              })}
            </div>
            {modalita === "ordinamento" && (
              <button onClick={caricaTutti} style={{
                width: "100%", marginTop: "0.85rem", padding: "0.5rem", backgroundColor: "transparent",
                color: "#6b7280", border: "1.5px solid #d1d5db", borderRadius: "8px", fontWeight: "600", fontSize: "0.8rem", cursor: "pointer",
              }}>
                Reset
              </button>
            )}
          </aside>

          {/* ══ AREA DESTRA: griglia + pannello dettaglio ══ */}
          <div style={{ flex: 1, minWidth: 0 }}>

            {caricamento && (
              <div style={{ textAlign: "center", padding: "5rem", color: "#9ca3af" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>⏳</div>
                <p style={{ fontWeight: "500" }}>Caricamento servizi...</p>
              </div>
            )}

            {!caricamento && servizi.length === 0 && (
              <div style={{ textAlign: "center", padding: "5rem 2rem", color: "#6b7280" }}>
                <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔎</div>
                <p style={{ fontSize: "1.1rem", fontWeight: "600", color: "#374151", marginBottom: "0.5rem" }}>Nessun servizio trovato</p>
                <p style={{ fontSize: "0.875rem" }}>Prova a modificare i parametri di ricerca</p>
              </div>
            )}

            {!caricamento && servizi.length > 0 && (
              <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>

                {/* Griglia card */}
                <div style={{
                  flex: servizioSelezionato ? "0 0 52%" : "1",
                  display: "grid",
                  gridTemplateColumns: servizioSelezionato ? "1fr" : "repeat(auto-fill, minmax(260px, 1fr))",
                  gap: "1rem",
                }}>
                  {servizi.map((s) => {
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
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default TuttiServizi;
