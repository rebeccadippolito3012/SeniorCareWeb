// ============================================================
// MiePrenotazioniFornitore.jsx — Prenotazioni ricevute dal fornitore
// - Lista con filtro per nome servizio e stato
// - Ordinamento per data (API dedicata)
// - Pannello dettaglio con azioni: Accetta / Rifiuta / Controproposta
// API: GET /api/Prenotazione/GetPrenotazioniRicevute
// API: GET /api/Prenotazione/OrdinaPrenotazioniByDataFornitore
// API: PUT /api/Prenotazione/AggiornaStatoPrenotazione
// ============================================================

import { useState, useEffect } from "react";
import NavbarFornitore from "../components/NavbarFornitore";
import Footer from "../components/Footer";
import { getPrenotazioniRicevute, ordinaPrenotazioniFornitore, aggiornaStatoPrenotazione } from "../api/authApi";

const statoConfig = {
  0: { label: "Annullata",  bg: "#fee2e2", text: "#991b1b", emoji: "❌" },
  1: { label: "In attesa",  bg: "#fef3c7", text: "#92400e", emoji: "⏳" },
  2: { label: "Confermata", bg: "#dcfce7", text: "#166534", emoji: "✅" },
};

const getStatoConfig = (stato) => statoConfig[stato] ?? { label: `Stato ${stato}`, bg: "#f1f5f9", text: "#475569", emoji: "❓" };

const formatData = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("it-IT", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

// ── Pannello azione fornitore ────────────────────────────────
function PannelloAzioni({ prenotazione, onAggiornato, onChiudi }) {
  const [azione, setAzione]                 = useState(null); // "accetta" | "rifiuta" | "controproposta"
  const [dataContro, setDataContro]         = useState("");
  const [invio, setInvio]                   = useState(false);
  const [errore, setErrore]                 = useState("");
  const [successo, setSuccesso]             = useState("");

  const p = prenotazione;
  const stato = getStatoConfig(p.stato);

  const eseguiAzione = async () => {
    setErrore(""); setSuccesso("");
    if (azione === "controproposta" && !dataContro) {
      setErrore("Inserisci la data per la controproposta.");
      return;
    }
    setInvio(true);
    try {
      if (azione === "accetta") {
        await aggiornaStatoPrenotazione({ codPrenotazione: p.codPrenotazione, nuovoStato: 2 });
        setSuccesso("✅ Prenotazione accettata!");
      } else if (azione === "rifiuta") {
        await aggiornaStatoPrenotazione({ codPrenotazione: p.codPrenotazione, nuovoStato: 0 });
        setSuccesso("❌ Prenotazione annullata.");
      } else if (azione === "controproposta") {
        await aggiornaStatoPrenotazione({ codPrenotazione: p.codPrenotazione, nuovoStato: 1, controProposta: new Date(dataContro).toISOString() });
        setSuccesso("⚡ Controproposta inviata!");
      }
      setTimeout(() => { onAggiornato(); }, 1200);
    } catch { setErrore("Errore durante l'aggiornamento. Riprova."); }
    finally { setInvio(false); }
  };

  return (
    <div style={{ flex: "0 0 45%", backgroundColor: "white", borderRadius: "16px", padding: "2rem", border: "2px solid #e5e7eb", boxShadow: "0 4px 20px rgba(0,0,0,0.07)", display: "flex", flexDirection: "column", gap: "1.25rem", position: "sticky", top: "1rem" }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: "800", color: "#111827" }}>{p.nomeServizio || "Servizio"}</h2>
          <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.82rem", color: "#6b7280" }}>Prenotazione #{p.codPrenotazione}</p>
        </div>
        <button onClick={onChiudi} style={{ background: "#f3f4f6", border: "none", borderRadius: "8px", width: "32px", height: "32px", cursor: "pointer", fontSize: "1rem", color: "#6b7280", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
      </div>

      {/* Stato badge */}
      <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: stato.bg, color: stato.text, padding: "0.5rem 1rem", borderRadius: "999px", fontWeight: "700", fontSize: "0.9rem", alignSelf: "flex-start" }}>
        {stato.emoji} {stato.label}
      </div>

      <div style={{ height: "1px", backgroundColor: "#f3f4f6" }} />

      {/* Dati utente */}
      <div>
        <p style={{ fontSize: "0.75rem", fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>Cliente</p>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ width: "42px", height: "42px", borderRadius: "999px", backgroundColor: "#e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="24" height="24" fill="none">
              <circle cx="16" cy="11" r="5" fill="#9ca3af" />
              <path d="M6 28 C6 21 10 18 16 18 C22 18 26 21 26 28" fill="#9ca3af" />
            </svg>
          </div>
          <div>
            <p style={{ fontSize: "0.95rem", fontWeight: "700", color: "#374151", margin: 0 }}>{p.nomeUtente} {p.cognomeUtente}</p>
            <p style={{ fontSize: "0.8rem", color: "#9ca3af", margin: "0.1rem 0 0 0" }}>{p.emailUtente}</p>
            {p.telefonoUtente && <p style={{ fontSize: "0.8rem", color: "#9ca3af", margin: "0.1rem 0 0 0" }}>📞 {p.telefonoUtente}</p>}
          </div>
        </div>
      </div>

      {/* Dettagli prenotazione */}
      {[
        { label: "Data richiesta", valore: formatData(p.dataErogazione) },
        { label: "Indirizzo", valore: p.indirizzoErogazione },
        { label: "Email familiare", valore: p.emailFamiliare || "—" },
      ].map(({ label, valore }) => (
        <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #f3f4f6", paddingBottom: "0.6rem", gap: "1rem" }}>
          <span style={{ fontSize: "0.82rem", color: "#6b7280", fontWeight: "600", flexShrink: 0 }}>{label}</span>
          <span style={{ fontSize: "0.85rem", color: "#111827", fontWeight: "700", textAlign: "right" }}>{valore}</span>
        </div>
      ))}

      {/* Controproposta esistente */}
      {p.controProposta && (
        <div style={{ backgroundColor: "#fef3c7", border: "1px solid #fcd34d", borderRadius: "10px", padding: "0.875rem 1rem" }}>
          <p style={{ margin: "0 0 0.25rem 0", fontSize: "0.78rem", fontWeight: "700", color: "#92400e", textTransform: "uppercase" }}>⚡ Controproposta inviata</p>
          <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: "700", color: "#92400e" }}>{formatData(p.controProposta)}</p>
        </div>
      )}

      <div style={{ height: "1px", backgroundColor: "#f3f4f6" }} />

      {/* ── CASO 1: IN ATTESA senza controproposta dell'anziano → accetta, rifiuta, controproponi */}
      {p.stato === 1 && !p.controProposta && (
        <>
          <p style={{ fontSize: "0.75rem", fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>Gestisci prenotazione</p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <button onClick={() => setAzione(azione === "accetta" ? null : "accetta")}
              style={{ flex: 1, padding: "0.7rem", border: "2px solid", borderColor: azione === "accetta" ? "#166534" : "#bbf7d0", borderRadius: "10px", backgroundColor: azione === "accetta" ? "#dcfce7" : "white", color: "#166534", fontWeight: "700", fontSize: "0.85rem", cursor: "pointer" }}>
              ✅ Accetta
            </button>
            <button onClick={() => setAzione(azione === "rifiuta" ? null : "rifiuta")}
              style={{ flex: 1, padding: "0.7rem", border: "2px solid", borderColor: azione === "rifiuta" ? "#991b1b" : "#fecaca", borderRadius: "10px", backgroundColor: azione === "rifiuta" ? "#fee2e2" : "white", color: "#991b1b", fontWeight: "700", fontSize: "0.85rem", cursor: "pointer" }}>
              ❌ Rifiuta
            </button>
            <button onClick={() => setAzione(azione === "controproposta" ? null : "controproposta")}
              style={{ flex: 1, padding: "0.7rem", border: "2px solid", borderColor: azione === "controproposta" ? "#92400e" : "#fcd34d", borderRadius: "10px", backgroundColor: azione === "controproposta" ? "#fef3c7" : "white", color: "#92400e", fontWeight: "700", fontSize: "0.85rem", cursor: "pointer" }}>
              ⚡ Controproposta
            </button>
          </div>
          {azione === "controproposta" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", backgroundColor: "#fef3c7", borderRadius: "10px", padding: "1rem" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "#92400e", textTransform: "uppercase", letterSpacing: "0.04em" }}>Data alternativa proposta *</label>
              <input type="datetime-local" value={dataContro} onChange={(e) => setDataContro(e.target.value)}
                style={{ padding: "0.6rem 0.85rem", border: "1.5px solid #fcd34d", borderRadius: "8px", fontSize: "0.875rem", outline: "none", color: "#374151" }} />
            </div>
          )}
          {azione === "accetta" && <p style={{ margin: 0, fontSize: "0.85rem", color: "#166534", backgroundColor: "#dcfce7", padding: "0.75rem", borderRadius: "8px" }}>Accetterai la prenotazione nella data richiesta dal cliente.</p>}
          {azione === "rifiuta" && <p style={{ margin: 0, fontSize: "0.85rem", color: "#991b1b", backgroundColor: "#fee2e2", padding: "0.75rem", borderRadius: "8px" }}>La prenotazione verrà annullata.</p>}
          {errore && <p style={{ margin: 0, padding: "0.75rem", backgroundColor: "#fee2e2", color: "#991b1b", borderRadius: "8px", fontSize: "0.85rem" }}>✕ {errore}</p>}
          {successo && <p style={{ margin: 0, padding: "0.75rem", backgroundColor: "#dcfce7", color: "#166534", borderRadius: "8px", fontSize: "0.85rem" }}>{successo}</p>}
          {azione && !successo && (
            <button onClick={eseguiAzione} disabled={invio}
              style={{ padding: "0.875rem", border: "none", borderRadius: "10px", backgroundColor: invio ? "#9ca3af" : "#2d6a2d", color: "white", fontWeight: "700", fontSize: "0.95rem", cursor: invio ? "not-allowed" : "pointer" }}>
              {invio ? "Elaborazione..." : "Conferma"}
            </button>
          )}
        </>
      )}

      {/* ── CASO 2: IN ATTESA con controproposta dell'anziano → accetta, controproponi o rifiuta */}
      {p.stato === 1 && p.controProposta && (
        <>
          <div style={{ backgroundColor: "#fef3c7", border: "1px solid #fcd34d", borderRadius: "10px", padding: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <p style={{ margin: 0, fontSize: "0.78rem", fontWeight: "700", color: "#92400e", textTransform: "uppercase" }}>⚡ Controproposta del cliente</p>
            <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: "700", color: "#92400e" }}>{formatData(p.controProposta)}</p>
            <p style={{ margin: 0, fontSize: "0.82rem", color: "#78350f" }}>Il cliente ha proposto una data alternativa. Puoi accettare, controproporre o rifiutare.</p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <button onClick={() => setAzione(azione === "accetta" ? null : "accetta")}
              style={{ flex: 1, padding: "0.7rem", border: "2px solid", borderColor: azione === "accetta" ? "#166534" : "#bbf7d0", borderRadius: "10px", backgroundColor: azione === "accetta" ? "#dcfce7" : "white", color: "#166534", fontWeight: "700", fontSize: "0.85rem", cursor: "pointer" }}>
              ✅ Accetta
            </button>
            <button onClick={() => setAzione(azione === "controproposta" ? null : "controproposta")}
              style={{ flex: 1, padding: "0.7rem", border: "2px solid", borderColor: azione === "controproposta" ? "#92400e" : "#fcd34d", borderRadius: "10px", backgroundColor: azione === "controproposta" ? "#fef3c7" : "white", color: "#92400e", fontWeight: "700", fontSize: "0.85rem", cursor: "pointer" }}>
              ⚡ Controproponi
            </button>
            <button onClick={() => setAzione(azione === "rifiuta" ? null : "rifiuta")}
              style={{ flex: 1, padding: "0.7rem", border: "2px solid", borderColor: azione === "rifiuta" ? "#991b1b" : "#fecaca", borderRadius: "10px", backgroundColor: azione === "rifiuta" ? "#fee2e2" : "white", color: "#991b1b", fontWeight: "700", fontSize: "0.85rem", cursor: "pointer" }}>
              ❌ Rifiuta
            </button>
          </div>
          {azione === "controproposta" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", backgroundColor: "#fef3c7", borderRadius: "10px", padding: "1rem" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "#92400e", textTransform: "uppercase", letterSpacing: "0.04em" }}>La tua data alternativa *</label>
              <input type="datetime-local" value={dataContro} onChange={(e) => setDataContro(e.target.value)}
                style={{ padding: "0.6rem 0.85rem", border: "1.5px solid #fcd34d", borderRadius: "8px", fontSize: "0.875rem", outline: "none", color: "#374151" }} />
            </div>
          )}
          {azione === "accetta" && <p style={{ margin: 0, fontSize: "0.85rem", color: "#166534", backgroundColor: "#dcfce7", padding: "0.75rem", borderRadius: "8px" }}>Accetterai la data proposta dal cliente.</p>}
          {azione === "rifiuta" && <p style={{ margin: 0, fontSize: "0.85rem", color: "#991b1b", backgroundColor: "#fee2e2", padding: "0.75rem", borderRadius: "8px" }}>La prenotazione verrà annullata.</p>}
          {errore && <p style={{ margin: 0, padding: "0.75rem", backgroundColor: "#fee2e2", color: "#991b1b", borderRadius: "8px", fontSize: "0.85rem" }}>✕ {errore}</p>}
          {successo && <p style={{ margin: 0, padding: "0.75rem", backgroundColor: "#dcfce7", color: "#166534", borderRadius: "8px", fontSize: "0.85rem" }}>{successo}</p>}
          {azione && !successo && (
            <button onClick={eseguiAzione} disabled={invio}
              style={{ padding: "0.875rem", border: "none", borderRadius: "10px", backgroundColor: invio ? "#9ca3af" : "#2d6a2d", color: "white", fontWeight: "700", fontSize: "0.95rem", cursor: invio ? "not-allowed" : "pointer" }}>
              {invio ? "Elaborazione..." : "Conferma"}
            </button>
          )}
        </>
      )}

      {/* ── CASO 3: CONFERMATA → può annullare */}
      {p.stato === 2 && (
        <>
          {errore && <p style={{ margin: 0, padding: "0.75rem", backgroundColor: "#fee2e2", color: "#991b1b", borderRadius: "8px", fontSize: "0.85rem" }}>✕ {errore}</p>}
          {successo && <p style={{ margin: 0, padding: "0.75rem", backgroundColor: "#dcfce7", color: "#166534", borderRadius: "8px", fontSize: "0.85rem" }}>{successo}</p>}
          <button onClick={async () => { setErrore(""); setSuccesso(""); setInvio(true); try { await aggiornaStatoPrenotazione({ codPrenotazione: p.codPrenotazione, nuovoStato: 0 }); setSuccesso("❌ Prenotazione annullata."); setTimeout(() => { onAggiornato(); }, 1200); } catch { setErrore("Errore. Riprova."); } finally { setInvio(false); } }} disabled={invio}
            style={{ padding: "0.75rem", border: "2px solid #fca5a5", borderRadius: "10px", backgroundColor: "white", color: "#991b1b", fontWeight: "700", fontSize: "0.875rem", cursor: invio ? "not-allowed" : "pointer" }}>
            ❌ Annulla prenotazione confermata
          </button>
        </>
      )}

      {/* ── CASO 4: ANNULLATA → nessuna azione */}
      {p.stato === 0 && (
        <p style={{ margin: 0, fontSize: "0.875rem", color: "#6b7280", backgroundColor: "#f9fafb", padding: "0.875rem", borderRadius: "10px", textAlign: "center" }}>
          Questa prenotazione è stata annullata.
        </p>
      )}
    </div>
  );
}

// ── Componente principale ────────────────────────────────────
function MiePrenotazioniFornitore() {
  const [prenotazioni, setPrenotazioni]                   = useState([]);
  const [caricamento, setCaricamento]                     = useState(true);
  const [errore, setErrore]                               = useState(null);
  const [prenotazioneSelezionata, setPrenotazioneSelezionata] = useState(null);
  const [inputNome, setInputNome]       = useState("");
  const [filtroNome, setFiltroNome]     = useState("");
  const [filtroStato, setFiltroStato]   = useState("");

  useEffect(() => { caricaPrenotazioni(); }, []);

  const caricaPrenotazioni = async (nome = "", stato = "") => {
    setCaricamento(true); setErrore(null);
    try {
      const params = {};
      if (nome.trim()) params.nomeServizio = nome.trim();
      if (stato !== "") params.statoPrenotazione = parseInt(stato);
      const data = await getPrenotazioniRicevute(params);
      setPrenotazioni(data);
    } catch { setErrore("Errore nel caricamento delle prenotazioni."); }
    finally { setCaricamento(false); }
  };

  const handleFiltro = () => {
    setPrenotazioneSelezionata(null);
    setFiltroNome(inputNome);
    caricaPrenotazioni(inputNome, filtroStato);
  };

  const resetFiltri = () => {
    setInputNome(""); setFiltroNome(""); setFiltroStato("");
    setPrenotazioneSelezionata(null);
    caricaPrenotazioni("", "");
  };

  const handleAggiornato = () => {
    setPrenotazioneSelezionata(null);
    caricaPrenotazioni(filtroNome, filtroStato);
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8faf5", display: "flex", flexDirection: "column" }}>
      <NavbarFornitore />
      <main style={{ flex: 1, padding: "2.5rem 1.5rem", maxWidth: "1200px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>

        {/* Header */}
        <div style={{ marginBottom: "1.75rem" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: "800", color: "#1a2e1a", margin: 0 }}>📋 Prenotazioni ricevute</h1>
          {!caricamento && <p style={{ color: "#6b7280", fontSize: "0.85rem", margin: "0.25rem 0 0 0" }}>{prenotazioni.length} prenotazion{prenotazioni.length === 1 ? "e" : "i"}</p>}
        </div>

        {/* Filtri + Ordinamento */}
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.75rem", flexWrap: "wrap", alignItems: "flex-end" }}>

          {/* Filtro nome */}
          <div style={{ flex: "1 1 220px" }}>
            <label style={{ fontSize: "0.78rem", fontWeight: "700", color: "#374151", display: "block", marginBottom: "0.35rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>Filtra per servizio</label>
            <input type="text" value={inputNome} onChange={(e) => setInputNome(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleFiltro()}
              placeholder="Es. Taglio, Visita..."
              style={{ width: "100%", padding: "0.55rem 0.75rem", border: "1.5px solid #d1d5db", borderRadius: "8px", fontSize: "0.875rem", outline: "none", color: "#374151", boxSizing: "border-box" }} />
          </div>

          {/* Filtro stato */}
          <div style={{ flex: "1 1 160px" }}>
            <label style={{ fontSize: "0.78rem", fontWeight: "700", color: "#374151", display: "block", marginBottom: "0.35rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>Stato</label>
            <select value={filtroStato} onChange={(e) => setFiltroStato(e.target.value)}
              style={{ width: "100%", padding: "0.55rem 0.75rem", border: "1.5px solid #d1d5db", borderRadius: "8px", fontSize: "0.875rem", outline: "none", color: "#374151", backgroundColor: "white", boxSizing: "border-box" }}>
              <option value="">Tutti gli stati</option>
              <option value="1">⏳ In attesa</option>
              <option value="2">✅ Confermata</option>
              <option value="0">❌ Annullata</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button onClick={handleFiltro}
              style={{ padding: "0.55rem 1.1rem", backgroundColor: "#2d6a2d", color: "white", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "0.8rem", cursor: "pointer" }}>
              Cerca
            </button>
            {(inputNome || filtroNome || filtroStato) && (
              <button onClick={resetFiltri}
                style={{ padding: "0.55rem 0.75rem", backgroundColor: "white", color: "#6b7280", border: "1.5px solid #e5e7eb", borderRadius: "8px", fontWeight: "600", fontSize: "0.8rem", cursor: "pointer" }}>
                ✕ Reset
              </button>
            )}
          </div>

        </div>

        {/* Stati caricamento/errore */}
        {caricamento && (
          <div style={{ textAlign: "center", padding: "4rem", color: "#9ca3af" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>⏳</div>
            <p>Caricamento prenotazioni...</p>
          </div>
        )}

        {errore && (
          <div style={{ padding: "1rem", borderRadius: "10px", backgroundColor: "#fee2e2", color: "#991b1b", border: "1px solid #fecaca", fontSize: "0.875rem", marginBottom: "1.5rem" }}>✕ {errore}</div>
        )}

        {!caricamento && !errore && prenotazioni.length === 0 && (
          <div style={{ textAlign: "center", padding: "4rem 2rem", color: "#6b7280" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📭</div>
            <p style={{ fontSize: "1.1rem", fontWeight: "600", color: "#374151" }}>Nessuna prenotazione ricevuta</p>
          </div>
        )}

        {/* Lista + Dettaglio */}
        {!caricamento && prenotazioni.length > 0 && (
          <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>

            {/* Lista */}
            <div style={{ flex: prenotazioneSelezionata ? "0 0 52%" : "1", display: "flex", flexDirection: "column", gap: "0.875rem" }}>
              {prenotazioni.map((p) => {
                const stato = getStatoConfig(p.stato);
                const selezionata = prenotazioneSelezionata?.codPrenotazione === p.codPrenotazione;
                return (
                  <div key={p.codPrenotazione}
                    onClick={() => setPrenotazioneSelezionata(selezionata ? null : p)}
                    style={{
                      backgroundColor: "white", borderRadius: "14px", padding: "1.25rem",
                      border: selezionata ? "2px solid #2d6a2d" : "2px solid #e5e7eb",
                      boxShadow: selezionata ? "0 4px 16px rgba(45,106,45,0.15)" : "0 1px 4px rgba(0,0,0,0.06)",
                      cursor: "pointer", transition: "all 0.2s",
                      display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap",
                    }}
                    onMouseOver={(e) => { if (!selezionata) e.currentTarget.style.borderColor = "#86b886"; }}
                    onMouseOut={(e) => { if (!selezionata) e.currentTarget.style.borderColor = "#e5e7eb"; }}
                  >
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <p style={{ margin: "0 0 0.25rem 0", fontWeight: "800", fontSize: "1rem", color: "#111827" }}>{p.nomeServizio || "Servizio"}</p>
                      <p style={{ margin: 0, fontSize: "0.82rem", color: "#6b7280" }}>
                        {p.nomeUtente} {p.cognomeUtente} · 📅 {formatData(p.dataErogazione)}
                      </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      {p.controProposta && (
                        <span style={{ fontSize: "0.75rem", color: "#92400e", backgroundColor: "#fef3c7", padding: "0.2rem 0.6rem", borderRadius: "6px", fontWeight: "600" }}>⚡ Controproposta</span>
                      )}
                      <span style={{ backgroundColor: stato.bg, color: stato.text, padding: "0.3rem 0.75rem", borderRadius: "999px", fontSize: "0.78rem", fontWeight: "700" }}>
                        {stato.emoji} {stato.label}
                      </span>
                      <span style={{ color: selezionata ? "#2d6a2d" : "#9ca3af", fontSize: "1rem" }}>
                        {selezionata ? "▲" : "▼"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pannello dettaglio + azioni */}
            {prenotazioneSelezionata && (
              <PannelloAzioni
                prenotazione={prenotazioneSelezionata}
                onAggiornato={handleAggiornato}
                onChiudi={() => setPrenotazioneSelezionata(null)}
              />
            )}
          </div>
        )}

      </main>
      <Footer />
    </div>
  );
}

export default MiePrenotazioniFornitore;
