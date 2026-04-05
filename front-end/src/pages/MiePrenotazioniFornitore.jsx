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

// ─────────────────────────────────────────────────────────
// MAPPA STATO → STILE VISIVO (identica a MiePrenotazioniAnziano)
// 0 = Annullata | 1 = In attesa | 2 = Confermata
// ─────────────────────────────────────────────────────────
const statoConfig = {
  0: { label: "Annullata",  bg: "#fee2e2", text: "#991b1b", emoji: "❌" },
  1: { label: "In attesa",  bg: "#fef3c7", text: "#92400e", emoji: "⏳" },
  2: { label: "Confermata", bg: "#dcfce7", text: "#166534", emoji: "✅" },
};

// ?? = nullish coalescing: fallback per stati non previsti nel dizionario
const getStatoConfig = (stato) => statoConfig[stato] ?? { label: `Stato ${stato}`, bg: "#f1f5f9", text: "#475569", emoji: "❓" };

// Formatta una data ISO in formato italiano leggibile
const formatData = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("it-IT", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

// ─────────────────────────────────────────────────────────
// COMPONENTE SEPARATO: PannelloAzioni
// Contiene tutta la logica e il markup del pannello dettaglio + azioni del fornitore.
// È estratto come componente separato (invece di essere inline nel JSX del padre)
// per due motivi:
//   1. Ha il proprio stato locale (azione, dataContro, invio, errore, successo)
//      che viene resettato automaticamente quando il componente si smonta
//      (es. quando si seleziona una prenotazione diversa)
//   2. Rende il codice del componente principale più leggibile
//
// Props ricevute:
//   prenotazione = oggetto prenotazione selezionato
//   onAggiornato = callback chiamata dopo un'azione riuscita → ricarica la lista nel padre
//   onChiudi = callback per chiudere il pannello
// ─────────────────────────────────────────────────────────
function PannelloAzioni({ prenotazione, onAggiornato, onChiudi }) {

  // azione: quale pulsante è "attivo" (selezionato ma non ancora confermato)
  // null = nessuna azione selezionata | "accetta" | "rifiuta" | "controproposta"
  const [azione, setAzione]     = useState(null);
  const [dataContro, setDataContro] = useState("");  // data scelta dall'utente per la controproposta
  const [invio, setInvio]       = useState(false);   // true durante la chiamata API (disabilita bottoni)
  const [errore, setErrore]     = useState("");       // messaggio di errore specifico dell'azione
  const [successo, setSuccesso] = useState("");       // messaggio di successo dopo l'azione

  const p = prenotazione; // alias breve per leggibilità
  const stato = getStatoConfig(p.stato);

  // ─────────────────────────────────────────────────────────
  // Esegue l'azione selezionata chiamando l'API con il parametro corretto:
  //   accetta → nuovoStato: 2
  //   rifiuta → nuovoStato: 0
  //   controproposta → nuovoStato: 1 + controProposta (data ISO)
  // Dopo 1.2s chiama onAggiornato() → il padre ricarica la lista e chiude il pannello
  // ─────────────────────────────────────────────────────────
  const eseguiAzione = async () => {
    setErrore(""); setSuccesso("");
    // Validazione: la controproposta richiede una data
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
        // Convertiamo il valore datetime-local (es. "2024-06-15T10:30") in ISO 8601 per il backend
        await aggiornaStatoPrenotazione({ codPrenotazione: p.codPrenotazione, nuovoStato: 1, controProposta: new Date(dataContro).toISOString() });
        setSuccesso("⚡ Controproposta inviata!");
      }
      // Piccolo ritardo per far leggere il messaggio di successo prima di chiudere
      setTimeout(() => { onAggiornato(); }, 1200);
    } catch { setErrore("Errore durante l'aggiornamento. Riprova."); }
    finally { setInvio(false); }
  };

  return (
    // position: sticky + top: 1rem = il pannello rimane visibile mentre si scrolla la lista sinistra
    <div style={{ flex: "0 0 45%", backgroundColor: "white", borderRadius: "16px", padding: "2rem", border: "2px solid #e5e7eb", boxShadow: "0 4px 20px rgba(0,0,0,0.07)", display: "flex", flexDirection: "column", gap: "1.25rem", position: "sticky", top: "1rem" }}>

      {/* ── Header: nome servizio + numero prenotazione + bottone chiudi ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: "800", color: "#111827" }}>{p.nomeServizio || "Servizio"}</h2>
          <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.82rem", color: "#6b7280" }}>Prenotazione #{p.codPrenotazione}</p>
        </div>
        {/* Il bottone × chiama onChiudi passata dal padre → setta prenotazioneSelezionata a null */}
        <button onClick={onChiudi} style={{ background: "#f3f4f6", border: "none", borderRadius: "8px", width: "32px", height: "32px", cursor: "pointer", fontSize: "1rem", color: "#6b7280", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
      </div>

      {/* Badge stato — forma a pillola (borderRadius: "999px") */}
      <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: stato.bg, color: stato.text, padding: "0.5rem 1rem", borderRadius: "999px", fontWeight: "700", fontSize: "0.9rem", alignSelf: "flex-start" }}>
        {stato.emoji} {stato.label}
      </div>

      {/* Separatore */}
      <div style={{ height: "1px", backgroundColor: "#f3f4f6" }} />

      {/* ── Dati del cliente (utente anziano) ── */}
      <div>
        <p style={{ fontSize: "0.75rem", fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>Cliente</p>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {/* Avatar SVG inline — icona utente generica senza dipendenze esterne */}
          <div style={{ width: "42px", height: "42px", borderRadius: "999px", backgroundColor: "#e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="24" height="24" fill="none">
              <circle cx="16" cy="11" r="5" fill="#9ca3af" />
              <path d="M6 28 C6 21 10 18 16 18 C22 18 26 21 26 28" fill="#9ca3af" />
            </svg>
          </div>
          <div>
            <p style={{ fontSize: "0.95rem", fontWeight: "700", color: "#374151", margin: 0 }}>{p.nomeUtente} {p.cognomeUtente}</p>
            <p style={{ fontSize: "0.8rem", color: "#9ca3af", margin: "0.1rem 0 0 0" }}>{p.emailUtente}</p>
            {/* Telefono mostrato solo se presente (rendering condizionale con &&) */}
            {p.telefonoUtente && <p style={{ fontSize: "0.8rem", color: "#9ca3af", margin: "0.1rem 0 0 0" }}>📞 {p.telefonoUtente}</p>}
          </div>
        </div>
      </div>

      {/* ── Dettagli della prenotazione — renderizzati con map per evitare ripetizioni ── */}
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

      {/* Box controproposta esistente — mostrato solo se il fornitore ne ha già inviata una */}
      {p.controProposta && (
        <div style={{ backgroundColor: "#fef3c7", border: "1px solid #fcd34d", borderRadius: "10px", padding: "0.875rem 1rem" }}>
          <p style={{ margin: "0 0 0.25rem 0", fontSize: "0.78rem", fontWeight: "700", color: "#92400e", textTransform: "uppercase" }}>⚡ Controproposta inviata</p>
          <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: "700", color: "#92400e" }}>{formatData(p.controProposta)}</p>
        </div>
      )}

      <div style={{ height: "1px", backgroundColor: "#f3f4f6" }} />

      {/* ── CASO 1: IN ATTESA senza controproposta del cliente ──
          Il fornitore può: accettare, rifiutare o fare controproposta */}
      {p.stato === 1 && !p.controProposta && (
        <>
          <p style={{ fontSize: "0.75rem", fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>Gestisci prenotazione</p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            {/* Ogni bottone ha un doppio stile: "selezionato" (bordo pieno, sfondo colorato) vs "non selezionato" */}
            {/* Click sul bottone già selezionato → lo deseleziona (toggle) */}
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
          {/* Form data alternativa — appare solo se "controproposta" è selezionata */}
          {azione === "controproposta" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", backgroundColor: "#fef3c7", borderRadius: "10px", padding: "1rem" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "#92400e", textTransform: "uppercase", letterSpacing: "0.04em" }}>Data alternativa proposta *</label>
              {/* type="datetime-local" = input nativo con selettore data + ora senza librerie esterne */}
              <input type="datetime-local" value={dataContro} onChange={(e) => setDataContro(e.target.value)}
                style={{ padding: "0.6rem 0.85rem", border: "1.5px solid #fcd34d", borderRadius: "8px", fontSize: "0.875rem", outline: "none", color: "#374151" }} />
            </div>
          )}
          {/* Messaggi di conferma dell'azione selezionata (prima di cliccare Conferma) */}
          {azione === "accetta" && <p style={{ margin: 0, fontSize: "0.85rem", color: "#166534", backgroundColor: "#dcfce7", padding: "0.75rem", borderRadius: "8px" }}>Accetterai la prenotazione nella data richiesta dal cliente.</p>}
          {azione === "rifiuta" && <p style={{ margin: 0, fontSize: "0.85rem", color: "#991b1b", backgroundColor: "#fee2e2", padding: "0.75rem", borderRadius: "8px" }}>La prenotazione verrà annullata.</p>}
          {errore && <p style={{ margin: 0, padding: "0.75rem", backgroundColor: "#fee2e2", color: "#991b1b", borderRadius: "8px", fontSize: "0.85rem" }}>✕ {errore}</p>}
          {successo && <p style={{ margin: 0, padding: "0.75rem", backgroundColor: "#dcfce7", color: "#166534", borderRadius: "8px", fontSize: "0.85rem" }}>{successo}</p>}
          {/* Il bottone Conferma appare solo se un'azione è selezionata e non c'è già un successo */}
          {azione && !successo && (
            <button onClick={eseguiAzione} disabled={invio}
              style={{ padding: "0.875rem", border: "none", borderRadius: "10px", backgroundColor: invio ? "#9ca3af" : "#2d6a2d", color: "white", fontWeight: "700", fontSize: "0.95rem", cursor: invio ? "not-allowed" : "pointer" }}>
              {invio ? "Elaborazione..." : "Conferma"}
            </button>
          )}
        </>
      )}

      {/* ── CASO 2: IN ATTESA con controproposta del cliente ──
          Il cliente ha proposto una data alternativa; il fornitore può: accettare, controproporre o rifiutare */}
      {p.stato === 1 && p.controProposta && (
        <>
          {/* Box con la data proposta dal cliente */}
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

      {/* ── CASO 3: CONFERMATA ── Il fornitore può ancora annullare */}
      {p.stato === 2 && (
        <>
          {errore && <p style={{ margin: 0, padding: "0.75rem", backgroundColor: "#fee2e2", color: "#991b1b", borderRadius: "8px", fontSize: "0.85rem" }}>✕ {errore}</p>}
          {successo && <p style={{ margin: 0, padding: "0.75rem", backgroundColor: "#dcfce7", color: "#166534", borderRadius: "8px", fontSize: "0.85rem" }}>{successo}</p>}
          {/* onClick inline per azioni semplici a singola chiamata, senza bisogno di funzione separata */}
          <button onClick={async () => { setErrore(""); setSuccesso(""); setInvio(true); try { await aggiornaStatoPrenotazione({ codPrenotazione: p.codPrenotazione, nuovoStato: 0 }); setSuccesso("❌ Prenotazione annullata."); setTimeout(() => { onAggiornato(); }, 1200); } catch { setErrore("Errore. Riprova."); } finally { setInvio(false); } }} disabled={invio}
            style={{ padding: "0.75rem", border: "2px solid #fca5a5", borderRadius: "10px", backgroundColor: "white", color: "#991b1b", fontWeight: "700", fontSize: "0.875rem", cursor: invio ? "not-allowed" : "pointer" }}>
            ❌ Annulla prenotazione confermata
          </button>
        </>
      )}

      {/* ── CASO 4: ANNULLATA ── Nessuna azione disponibile */}
      {p.stato === 0 && (
        <p style={{ margin: 0, fontSize: "0.875rem", color: "#6b7280", backgroundColor: "#f9fafb", padding: "0.875rem", borderRadius: "10px", textAlign: "center" }}>
          Questa prenotazione è stata annullata.
        </p>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// COMPONENTE PRINCIPALE: MiePrenotazioniFornitore
// Gestisce: caricamento, filtri, ordinamento e selezione prenotazione
// Il pannello dettaglio è delegato al componente PannelloAzioni
// ─────────────────────────────────────────────────────────
function MiePrenotazioniFornitore() {
  const [prenotazioni, setPrenotazioni]                       = useState([]);   // lista prenotazioni ricevute
  const [caricamento, setCaricamento]                         = useState(true); // true durante le chiamate API
  const [errore, setErrore]                                   = useState(null); // errore di caricamento
  const [prenotazioneSelezionata, setPrenotazioneSelezionata] = useState(null); // prenotazione aperta nel pannello
  const [inputNome, setInputNome]   = useState("");   // valore del campo di testo (non ancora inviato all'API)
  const [filtroNome, setFiltroNome] = useState("");   // filtro per nome attualmente attivo nell'API
  const [filtroStato, setFiltroStato] = useState(""); // filtro per stato (inviato all'API, a differenza di MiePrenotazioniAnziano)

  // Carica le prenotazioni al montaggio
  useEffect(() => { caricaPrenotazioni(); }, []);

  // ─────────────────────────────────────────────────────────
  // Carica le prenotazioni con filtri opzionali.
  // A differenza di MiePrenotazioniAnziano, qui il filtro per stato
  // viene inviato direttamente all'API (non filtrato lato client)
  // ─────────────────────────────────────────────────────────
  const caricaPrenotazioni = async (nome = "", stato = "") => {
    setCaricamento(true); setErrore(null);
    try {
      const params = {};
      if (nome.trim()) params.nomeServizio = nome.trim();
      // parseInt converte la stringa del select nel numero atteso dall'API
      if (stato !== "") params.statoPrenotazione = parseInt(stato);
      const data = await getPrenotazioniRicevute(params); // GET con query string opzionale
      setPrenotazioni(data);
    } catch { setErrore("Errore nel caricamento delle prenotazioni."); }
    finally { setCaricamento(false); }
  };

  // Applica il filtro: sincronizza filtroNome con inputNome e ricarica
  const handleFiltro = () => {
    setPrenotazioneSelezionata(null); // chiude il pannello per evitare dati obsoleti
    setFiltroNome(inputNome);
    caricaPrenotazioni(inputNome, filtroStato);
  };

  // Reset completo di tutti i filtri
  const resetFiltri = () => {
    setInputNome(""); setFiltroNome(""); setFiltroStato("");
    setPrenotazioneSelezionata(null);
    caricaPrenotazioni("", "");
  };

  // Chiamata dal PannelloAzioni dopo un'azione riuscita:
  // chiude il pannello e ricarica la lista con i filtri correnti
  const handleAggiornato = () => {
    setPrenotazioneSelezionata(null);
    caricaPrenotazioni(filtroNome, filtroStato);
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8faf5", display: "flex", flexDirection: "column" }}>
      <NavbarFornitore />
      <main style={{ flex: 1, padding: "2.5rem 1.5rem", maxWidth: "1200px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>

        {/* ── Header ── */}
        <div style={{ marginBottom: "1.75rem" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: "800", color: "#1a2e1a", margin: 0 }}>📋 Prenotazioni ricevute</h1>
          {/* Plurale dinamico */}
          {!caricamento && <p style={{ color: "#6b7280", fontSize: "0.85rem", margin: "0.25rem 0 0 0" }}>{prenotazioni.length} prenotazion{prenotazioni.length === 1 ? "e" : "i"}</p>}
        </div>

        {/* ── Filtri: nome servizio + stato + bottoni cerca/reset ── */}
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.75rem", flexWrap: "wrap", alignItems: "flex-end" }}>

          {/* Filtro per nome servizio — Enter come alternativa al bottone Cerca */}
          <div style={{ flex: "1 1 220px" }}>
            <label style={{ fontSize: "0.78rem", fontWeight: "700", color: "#374151", display: "block", marginBottom: "0.35rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>Filtra per servizio</label>
            <input type="text" value={inputNome} onChange={(e) => setInputNome(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleFiltro()}
              placeholder="Es. Taglio, Visita..."
              style={{ width: "100%", padding: "0.55rem 0.75rem", border: "1.5px solid #d1d5db", borderRadius: "8px", fontSize: "0.875rem", outline: "none", color: "#374151", boxSizing: "border-box" }} />
          </div>

          {/* Filtro per stato — select HTML nativo */}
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

          {/* Bottoni Cerca e Reset */}
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button onClick={handleFiltro}
              style={{ padding: "0.55rem 1.1rem", backgroundColor: "#2d6a2d", color: "white", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "0.8rem", cursor: "pointer" }}>
              Cerca
            </button>
            {/* Reset visibile solo se almeno un filtro è attivo */}
            {(inputNome || filtroNome || filtroStato) && (
              <button onClick={resetFiltri}
                style={{ padding: "0.55rem 0.75rem", backgroundColor: "white", color: "#6b7280", border: "1.5px solid #e5e7eb", borderRadius: "8px", fontWeight: "600", fontSize: "0.8rem", cursor: "pointer" }}>
                ✕ Reset
              </button>
            )}
          </div>

        </div>

        {/* ── Stati di caricamento / errore / lista vuota ── */}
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

        {/* ── Lista + Pannello dettaglio (fianco a fianco) ── */}
        {!caricamento && prenotazioni.length > 0 && (
          <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>

            {/* Lista prenotazioni — si restringe quando il pannello è aperto */}
            <div style={{ flex: prenotazioneSelezionata ? "0 0 52%" : "1", display: "flex", flexDirection: "column", gap: "0.875rem" }}>
              {prenotazioni.map((p) => {
                const stato = getStatoConfig(p.stato);
                const selezionata = prenotazioneSelezionata?.codPrenotazione === p.codPrenotazione;
                return (
                  // Toggle: click apre il pannello, ri-click lo chiude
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
                      {/* Badge controproposta — visibile solo se c'è una controproposta in corso */}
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

            {/* Pannello dettaglio + azioni — delegato al componente PannelloAzioni */}
            {/* Quando prenotazioneSelezionata cambia, PannelloAzioni si smonta e rimonta
                resettando automaticamente il proprio stato locale (azione, errore, ecc.) */}
            {prenotazioneSelezionata && (
              <PannelloAzioni
                prenotazione={prenotazioneSelezionata}
                onAggiornato={handleAggiornato}       // ricarica la lista dopo un'azione
                onChiudi={() => setPrenotazioneSelezionata(null)} // chiude il pannello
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
