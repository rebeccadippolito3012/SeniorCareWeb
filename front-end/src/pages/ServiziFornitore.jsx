// ============================================================
// ServiziFornitore.jsx — Pagina "I miei servizi" del fornitore
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import NavbarFornitore from "../components/NavbarFornitore";
import Footer from "../components/Footer";
import {
  getServiziFornitore,
  modificaServizio,
  eliminaServizio,
  inserisciServizio,
} from "../api/authApi";

function ServiziFornitore() {
  const navigate = useNavigate();
  const [servizi, setServizi] = useState([]);
  const [servizioSelezionato, setServizioSelezionato] = useState(null);
  const [modalita, setModalita] = useState("dettaglio");
  const [formDati, setFormDati] = useState({
    nome: "", descrizione: "", categoria: "", citta: "", tariffaBase: "", durataStimata: "",
  });
  const [messaggio, setMessaggio] = useState(null);
  const [mostrConfermaElimina, setMostraConfermaElimina] = useState(false);
  const [caricamento, setCaricamento] = useState(true);

  useEffect(() => { caricaServizi(); }, []);

  const caricaServizi = async () => {
    setCaricamento(true);
    try {
      const lista = await getServiziFornitore();
      setServizi(lista);
    } catch (err) {
      setMessaggio({ tipo: "err", testo: "Errore nel caricamento dei servizi." });
    } finally {
      setCaricamento(false);
    }
  };

  const apriDettaglio = (servizio) => {
    setServizioSelezionato(servizio);
    setModalita("dettaglio");
    setMessaggio(null);
  };

  const apriModifica = () => {
    setFormDati({
      nome: servizioSelezionato.nomeServizio || "",
      descrizione: servizioSelezionato.descrizione || "",
      categoria: servizioSelezionato.categoria || "",
      citta: servizioSelezionato.cittaErogazione || "",
      tariffaBase: servizioSelezionato.tariffaBase?.toString() || "",
      durataStimata: servizioSelezionato.durataStimata?.toString() || "",
    });
    setModalita("modifica");
    setMessaggio(null);
  };

  const apriNuovoServizio = () => {
    setServizioSelezionato(null);
    setFormDati({ nome: "", descrizione: "", categoria: "", citta: "", tariffaBase: "", durataStimata: "" });
    setModalita("nuovo");
    setMessaggio(null);
  };

  const salvaModifica = async () => {
    try {
      await modificaServizio(servizioSelezionato.codServizio, {
        nome: formDati.nome,
        descrizione: formDati.descrizione,
        categoria: formDati.categoria,
        citta: formDati.citta,
        tariffaBase: parseFloat(formDati.tariffaBase),
        durataStimata: parseInt(formDati.durataStimata),
      });
      const aggiornato = {
        ...servizioSelezionato,
        nomeServizio: formDati.nome,
        descrizione: formDati.descrizione,
        categoria: formDati.categoria,
        cittaErogazione: formDati.citta,
        tariffaBase: parseFloat(formDati.tariffaBase),
        durataStimata: parseInt(formDati.durataStimata),
      };
      setServizioSelezionato(aggiornato);
      setMessaggio({ tipo: "ok", testo: "Servizio modificato con successo!" });
      setModalita("dettaglio");
      await caricaServizi();
    } catch (err) {
      setMessaggio({ tipo: "err", testo: "Errore durante la modifica." });
    }
  };

  const salvaNuovoServizio = async () => {
    try {
      await inserisciServizio({
        nome: formDati.nome,
        descrizione: formDati.descrizione,
        categoria: formDati.categoria,
        citta: formDati.citta,
        tariffaBase: parseFloat(formDati.tariffaBase),
        durataStimata: parseInt(formDati.durataStimata),
      });
      setMessaggio({ tipo: "ok", testo: "Servizio creato con successo!" });
      setModalita("dettaglio");
      setServizioSelezionato(null);
      await caricaServizi();
    } catch (err) {
      setMessaggio({ tipo: "err", testo: "Errore durante la creazione del servizio." });
    }
  };

  const confermaElimina = async () => {
    try {
      await eliminaServizio(servizioSelezionato.codServizio);
      setMostraConfermaElimina(false);
      setServizioSelezionato(null);
      setMessaggio({ tipo: "ok", testo: "Servizio eliminato con successo." });
      await caricaServizi();
    } catch (err) {
      setMostraConfermaElimina(false);
      setMessaggio({ tipo: "err", testo: "Errore durante l'eliminazione." });
    }
  };

  const aggiornaForm = (campo, valore) => {
    setFormDati((prev) => ({ ...prev, [campo]: valore }));
  };

  // Colori per categoria badge
  const categoriaColore = (cat) => {
    const mappa = {
      badante: { bg: "#fef3c7", text: "#92400e" },
      medico: { bg: "#dbeafe", text: "#1e40af" },
      infermiere: { bg: "#e0f2fe", text: "#0369a1" },
      fisioterapista: { bg: "#f3e8ff", text: "#7e22ce" },
      artigiano: { bg: "#fce7f3", text: "#9d174d" },
      pulizie: { bg: "#dcfce7", text: "#166534" },
    };
    const key = cat?.toLowerCase();
    return mappa[key] || { bg: "#f1f5f9", text: "#475569" };
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8faf5", display: "flex", flexDirection: "column" }}>
      <NavbarFornitore />

      <main style={{ flex: 1, padding: "2.5rem 1.5rem", maxWidth: "1200px", margin: "0 auto", width: "100%" }}>

        {/* ── HEADER ── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontSize: "1.875rem", fontWeight: "800", color: "#1a2e1a", margin: 0 }}>
              I miei servizi
            </h1>
            <p style={{ color: "#6b7280", marginTop: "0.25rem", fontSize: "0.875rem" }}>
              Gestisci i servizi che offri ai tuoi clienti
            </p>
          </div>
          <button
            onClick={apriNuovoServizio}
            style={{
              backgroundColor: "#2d6a2d",
              color: "white",
              border: "none",
              borderRadius: "10px",
              padding: "0.625rem 1.25rem",
              fontWeight: "700",
              fontSize: "0.875rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              boxShadow: "0 2px 8px rgba(45,106,45,0.3)",
              transition: "all 0.2s",
            }}
            onMouseOver={(e) => { e.currentTarget.style.backgroundColor = "#1f4d1f"; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseOut={(e) => { e.currentTarget.style.backgroundColor = "#2d6a2d"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <span style={{ fontSize: "1.1rem" }}>+</span> Nuovo servizio
          </button>
        </div>

        {/* ── MESSAGGIO FEEDBACK ── */}
        {messaggio && (
          <div style={{
            marginBottom: "1.5rem",
            padding: "0.875rem 1.25rem",
            borderRadius: "10px",
            fontSize: "0.875rem",
            fontWeight: "500",
            backgroundColor: messaggio.tipo === "ok" ? "#dcfce7" : "#fee2e2",
            color: messaggio.tipo === "ok" ? "#166534" : "#991b1b",
            border: `1px solid ${messaggio.tipo === "ok" ? "#bbf7d0" : "#fecaca"}`,
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}>
            <span>{messaggio.tipo === "ok" ? "✓" : "✕"}</span>
            {messaggio.testo}
          </div>
        )}

        {/* ── LAYOUT PRINCIPALE ── */}
        <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>

          {/* ── COLONNA SINISTRA: griglia card ── */}
          <div style={{ flex: servizioSelezionato || modalita === "nuovo" ? "0 0 50%" : "1" }}>

            {caricamento ? (
              <div style={{ textAlign: "center", padding: "3rem", color: "#9ca3af" }}>
                <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>⏳</div>
                <p>Caricamento servizi...</p>
              </div>
            ) : servizi.length === 0 ? (
              <div style={{ textAlign: "center", padding: "4rem 2rem", color: "#6b7280" }}>
                <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📋</div>
                <p style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "0.5rem", color: "#374151" }}>
                  Nessun servizio pubblicato
                </p>
                <p style={{ fontSize: "0.875rem", marginBottom: "1.5rem" }}>
                  Inizia aggiungendo il tuo primo servizio
                </p>
                <button
                  onClick={apriNuovoServizio}
                  style={{
                    backgroundColor: "#2d6a2d", color: "white", border: "none",
                    borderRadius: "10px", padding: "0.75rem 1.5rem",
                    fontWeight: "700", fontSize: "0.875rem", cursor: "pointer",
                  }}
                >
                  Crea il tuo primo servizio
                </button>
              </div>
            ) : (
              <div style={{
                display: "grid",
                gap: "1rem",
                gridTemplateColumns: servizioSelezionato || modalita === "nuovo"
                  ? "1fr"
                  : "repeat(auto-fill, minmax(260px, 1fr))",
              }}>
                {servizi.map((s) => {
                  const colori = categoriaColore(s.categoria);
                  const selezionato = servizioSelezionato?.codServizio === s.codServizio;
                  return (
                    <div
                      key={s.codServizio}
                      onClick={() => apriDettaglio(s)}
                      style={{
                        backgroundColor: "white",
                        borderRadius: "14px",
                        padding: "1.25rem",
                        cursor: "pointer",
                        border: selezionato ? "2px solid #2d6a2d" : "2px solid #e5e7eb",
                        boxShadow: selezionato
                          ? "0 4px 16px rgba(45,106,45,0.15)"
                          : "0 1px 4px rgba(0,0,0,0.06)",
                        transition: "all 0.2s",
                        position: "relative",
                        overflow: "hidden",
                      }}
                      onMouseOver={(e) => {
                        if (!selezionato) {
                          e.currentTarget.style.border = "2px solid #86b886";
                          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }
                      }}
                      onMouseOut={(e) => {
                        if (!selezionato) {
                          e.currentTarget.style.border = "2px solid #e5e7eb";
                          e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.06)";
                          e.currentTarget.style.transform = "translateY(0)";
                        }
                      }}
                    >
                      {/* Badge categoria */}
                      <span style={{
                        display: "inline-block",
                        backgroundColor: colori.bg,
                        color: colori.text,
                        fontSize: "0.7rem",
                        fontWeight: "700",
                        padding: "0.2rem 0.6rem",
                        borderRadius: "999px",
                        marginBottom: "0.75rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      }}>
                        {s.categoria}
                      </span>

                      {/* Nome servizio */}
                      <h3 style={{
                        fontSize: "1rem",
                        fontWeight: "800",
                        color: "#111827",
                        margin: "0 0 0.4rem 0",
                        lineHeight: "1.3",
                      }}>
                        {s.nomeServizio}
                      </h3>

                      {/* Città */}
                      <p style={{ fontSize: "0.8rem", color: "#6b7280", margin: "0 0 0.75rem 0", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        📍 {s.cittaErogazione}
                      </p>

                      {/* Divisore */}
                      <div style={{ height: "1px", backgroundColor: "#f3f4f6", margin: "0.75rem 0" }} />

                      {/* Footer card */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{
                          fontSize: "1.1rem",
                          fontWeight: "800",
                          color: "#2d6a2d",
                        }}>
                          €{s.tariffaBase}<span style={{ fontSize: "0.75rem", fontWeight: "500", color: "#6b7280" }}>/ora</span>
                        </span>
                        <span style={{
                          fontSize: "0.75rem",
                          color: "#9ca3af",
                          backgroundColor: "#f9fafb",
                          padding: "0.2rem 0.5rem",
                          borderRadius: "6px",
                        }}>
                          ⏱ {s.durataStimata} min
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── COLONNA DESTRA: pannello dettaglio / modifica / nuovo ── */}
          {(servizioSelezionato || modalita === "nuovo") && (
            <div style={{
              flex: "0 0 50%",
              backgroundColor: "white",
              borderRadius: "16px",
              padding: "2rem",
              border: "2px solid #e5e7eb",
              boxShadow: "0 4px 20px rgba(0,0,0,0.07)",
              display: "flex",
              flexDirection: "column",
              gap: "1.25rem",
              position: "sticky",
              top: "1rem",
            }}>

              {/* ─── MODALITA DETTAGLIO ─── */}
              {modalita === "dettaglio" && servizioSelezionato && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <span style={{
                        display: "inline-block",
                        backgroundColor: categoriaColore(servizioSelezionato.categoria).bg,
                        color: categoriaColore(servizioSelezionato.categoria).text,
                        fontSize: "0.7rem",
                        fontWeight: "700",
                        padding: "0.2rem 0.6rem",
                        borderRadius: "999px",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        marginBottom: "0.5rem",
                      }}>
                        {servizioSelezionato.categoria}
                      </span>
                      <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#111827", margin: 0, lineHeight: "1.2" }}>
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
                    >
                      ×
                    </button>
                  </div>

                  {/* Info chips */}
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
                    <p style={{
                      fontSize: "0.9rem", color: "#374151", lineHeight: "1.7",
                      backgroundColor: "#f9fafb", borderRadius: "10px",
                      padding: "1rem", margin: 0,
                    }}>
                      {servizioSelezionato.descrizione}
                    </p>
                  </div>

                  {/* Bottoni */}
                  <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                    <button
                      onClick={apriModifica}
                      style={{
                        flex: 1, padding: "0.75rem", borderRadius: "10px",
                        backgroundColor: "#2d6a2d", color: "white",
                        border: "none", fontWeight: "700", fontSize: "0.875rem",
                        cursor: "pointer", transition: "all 0.2s",
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#1f4d1f"}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#2d6a2d"}
                    >
                      ✏️ Modifica
                    </button>
                    <button
                      onClick={() => setMostraConfermaElimina(true)}
                      style={{
                        flex: 1, padding: "0.75rem", borderRadius: "10px",
                        backgroundColor: "white", color: "#dc2626",
                        border: "2px solid #fecaca", fontWeight: "700", fontSize: "0.875rem",
                        cursor: "pointer", transition: "all 0.2s",
                      }}
                      onMouseOver={(e) => { e.currentTarget.style.backgroundColor = "#fee2e2"; }}
                      onMouseOut={(e) => { e.currentTarget.style.backgroundColor = "white"; }}
                    >
                      🗑️ Elimina
                    </button>
                  </div>
                </>
              )}

              {/* ─── MODALITA MODIFICA ─── */}
              {modalita === "modifica" && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h2 style={{ fontSize: "1.25rem", fontWeight: "800", color: "#111827", margin: 0 }}>
                      Modifica servizio
                    </h2>
                    <button
                      onClick={() => setModalita("dettaglio")}
                      style={{
                        background: "#f3f4f6", border: "none", borderRadius: "8px",
                        width: "32px", height: "32px", cursor: "pointer",
                        fontSize: "1rem", color: "#6b7280",
                      }}
                    >
                      ×
                    </button>
                  </div>
                  <FormServizio dati={formDati} onChange={aggiornaForm} />
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button
                      onClick={salvaModifica}
                      style={{
                        flex: 1, padding: "0.75rem", borderRadius: "10px",
                        backgroundColor: "#2d6a2d", color: "white",
                        border: "none", fontWeight: "700", fontSize: "0.875rem", cursor: "pointer",
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#1f4d1f"}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#2d6a2d"}
                    >
                      Salva modifiche
                    </button>
                    <button
                      onClick={() => setModalita("dettaglio")}
                      style={{
                        flex: 1, padding: "0.75rem", borderRadius: "10px",
                        backgroundColor: "white", color: "#6b7280",
                        border: "2px solid #e5e7eb", fontWeight: "700", fontSize: "0.875rem", cursor: "pointer",
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#f9fafb"}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = "white"}
                    >
                      Annulla
                    </button>
                  </div>
                </>
              )}

              {/* ─── MODALITA NUOVO SERVIZIO ─── */}
              {modalita === "nuovo" && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h2 style={{ fontSize: "1.25rem", fontWeight: "800", color: "#111827", margin: 0 }}>
                      Nuovo servizio
                    </h2>
                    <button
                      onClick={() => { setModalita("dettaglio"); setServizioSelezionato(null); }}
                      style={{
                        background: "#f3f4f6", border: "none", borderRadius: "8px",
                        width: "32px", height: "32px", cursor: "pointer",
                        fontSize: "1rem", color: "#6b7280",
                      }}
                    >
                      ×
                    </button>
                  </div>
                  <FormServizio dati={formDati} onChange={aggiornaForm} />
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button
                      onClick={salvaNuovoServizio}
                      style={{
                        flex: 1, padding: "0.75rem", borderRadius: "10px",
                        backgroundColor: "#2d6a2d", color: "white",
                        border: "none", fontWeight: "700", fontSize: "0.875rem", cursor: "pointer",
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#1f4d1f"}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#2d6a2d"}
                    >
                      Pubblica servizio
                    </button>
                    <button
                      onClick={() => { setModalita("dettaglio"); setServizioSelezionato(null); }}
                      style={{
                        flex: 1, padding: "0.75rem", borderRadius: "10px",
                        backgroundColor: "white", color: "#6b7280",
                        border: "2px solid #e5e7eb", fontWeight: "700", fontSize: "0.875rem", cursor: "pointer",
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#f9fafb"}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = "white"}
                    >
                      Annulla
                    </button>
                  </div>
                </>
              )}

            </div>
          )}
        </div>
      </main>

      {/* ── MODALE CONFERMA ELIMINAZIONE ── */}
      {mostrConfermaElimina && (
        <div style={{
          position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50,
        }}>
          <div style={{
            backgroundColor: "white", borderRadius: "16px",
            padding: "2rem", maxWidth: "400px", width: "90%",
            boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          }}>
            <div style={{ fontSize: "2.5rem", textAlign: "center", marginBottom: "1rem" }}>🗑️</div>
            <h3 style={{ fontSize: "1.2rem", fontWeight: "800", color: "#111827", margin: "0 0 0.75rem 0", textAlign: "center" }}>
              Elimina servizio
            </h3>
            <p style={{ color: "#6b7280", textAlign: "center", fontSize: "0.9rem", lineHeight: "1.5", margin: "0 0 1.5rem 0" }}>
              Sei sicuro di voler eliminare <strong style={{ color: "#111827" }}>{servizioSelezionato?.nomeServizio}</strong>?
              <br />Questa azione non può essere annullata.
            </p>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button
                onClick={confermaElimina}
                style={{
                  flex: 1, padding: "0.75rem", borderRadius: "10px",
                  backgroundColor: "#dc2626", color: "white",
                  border: "none", fontWeight: "700", fontSize: "0.875rem", cursor: "pointer",
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#b91c1c"}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#dc2626"}
              >
                Sì, elimina
              </button>
              <button
                onClick={() => setMostraConfermaElimina(false)}
                style={{
                  flex: 1, padding: "0.75rem", borderRadius: "10px",
                  backgroundColor: "white", color: "#374151",
                  border: "2px solid #e5e7eb", fontWeight: "700", fontSize: "0.875rem", cursor: "pointer",
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#f9fafb"}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = "white"}
              >
                Annulla
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// SOTTO-COMPONENTE: FormServizio
// ─────────────────────────────────────────────────────────
function FormServizio({ dati, onChange }) {
  const inputStyle = {
    border: "2px solid #e5e7eb",
    borderRadius: "8px",
    padding: "0.625rem 0.875rem",
    width: "100%",
    fontSize: "0.875rem",
    outline: "none",
    boxSizing: "border-box",
    color: "#111827",
    transition: "border-color 0.2s",
  };

  const labelStyle = {
    display: "block",
    fontSize: "0.75rem",
    fontWeight: "700",
    color: "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginBottom: "0.35rem",
  };

  const handleFocus = (e) => { e.target.style.borderColor = "#2d6a2d"; };
  const handleBlur = (e) => { e.target.style.borderColor = "#e5e7eb"; };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

      <div>
        <label style={labelStyle}>Nome servizio</label>
        <input
          type="text"
          value={dati.nome}
          onChange={(e) => onChange("nome", e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder="Es. Assistenza domiciliare"
          style={inputStyle}
        />
      </div>

      <div>
        <label style={labelStyle}>Categoria</label>
        <input
          type="text"
          value={dati.categoria}
          onChange={(e) => onChange("categoria", e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder="Es. Badante, Medico, Artigiano..."
          style={inputStyle}
        />
      </div>

      <div>
        <label style={labelStyle}>Città di erogazione</label>
        <input
          type="text"
          value={dati.citta}
          onChange={(e) => onChange("citta", e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder="Es. Roma"
          style={inputStyle}
        />
      </div>

      <div style={{ display: "flex", gap: "0.75rem" }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Tariffa base (€/ora)</label>
          <input
            type="number"
            value={dati.tariffaBase}
            onChange={(e) => onChange("tariffaBase", e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder="Es. 25"
            style={inputStyle}
            min="0"
          />
        </div>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Durata stimata (min)</label>
          <input
            type="number"
            value={dati.durataStimata}
            onChange={(e) => onChange("durataStimata", e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder="Es. 60"
            style={inputStyle}
            min="0"
          />
        </div>
      </div>

      <div>
        <label style={labelStyle}>Descrizione</label>
        <textarea
          value={dati.descrizione}
          onChange={(e) => onChange("descrizione", e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder="Descrivi il tuo servizio..."
          rows={4}
          style={{ ...inputStyle, resize: "vertical" }}
        />
      </div>

    </div>
  );
}

export default ServiziFornitore;
