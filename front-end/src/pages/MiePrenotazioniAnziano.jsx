// ============================================================
// MiePrenotazioniAnziano.jsx — Le prenotazioni dell'utente anziano
// - Lista prenotazioni con ordinamento per data (ASC/DESC)
// - Card prenotazione → click → pannello dettaglio con stato
// API: GET /api/Prenotazione/GetPrenotazioniEffettuateUtente
// API: GET /api/Prenotazione/OrdinaPrenotazioniUtente
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getPrenotazioniUtente, ordinaPrenotazioniUtente, aggiornaStatoPrenotazione } from "../api/authApi";

// ─────────────────────────────────────────────────────────
// MAPPA STATO → STILE VISIVO
// I valori numerici vengono dal backend (0, 1, 2) e vengono
// tradotti in etichetta leggibile, colori e emoji
// Definita fuori dal componente: non cambia mai → nessun re-render inutile
// ─────────────────────────────────────────────────────────
const statoConfig = {
  0: { label: "Annullata",  bg: "#fee2e2", text: "#991b1b", emoji: "❌" }, // rosso
  1: { label: "In attesa",  bg: "#fef3c7", text: "#92400e", emoji: "⏳" }, // giallo
  2: { label: "Confermata", bg: "#dcfce7", text: "#166534", emoji: "✅" }, // verde
};

// Restituisce la config per lo stato dato, oppure un fallback generico per stati sconosciuti
// ?? è il "nullish coalescing operator": usa il valore di destra solo se il sinistro è null/undefined
const getStatoConfig = (stato) => statoConfig[stato] ?? { label: `Stato ${stato}`, bg: "#f1f5f9", text: "#475569", emoji: "❓" };

// ─────────────────────────────────────────────────────────
// HELPER: formatta una data ISO in formato italiano leggibile
// Es: "2024-06-15T10:30:00" → "15 giugno 2024, 10:30"
// Se la data è null/undefined restituisce "—" (trattino em)
// ─────────────────────────────────────────────────────────
const formatData = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);  //Converte la stringa iso in un oggetto Date JavaScript
  return d.toLocaleDateString("it-IT", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });  //Converte la data in una stringa leggibile usando il formato italiano
};

function MiePrenotazioniAnziano() {
  const navigate = useNavigate();

  // ── STATI DEL COMPONENTE ──
  const [prenotazioni, setPrenotazioni]                       = useState([]);    // array di prenotazioni ricevute dall'API
  const [caricamento, setCaricamento]                         = useState(true);  // true durante le chiamate API
  const [errore, setErrore]                                   = useState(null);  // messaggio di errore generico (caricamento)
  const [prenotazioneSelezionata, setPrenotazioneSelezionata] = useState(null);  // oggetto prenotazione aperto nel pannello dettaglio
  const [ordine, setOrdine]                                   = useState(null);  // null = ordine default API | "ASC" | "DESC"
  const [filtroNome, setFiltroNome]                           = useState("");    // filtro attivo (quello che l'API riceve)
  const [inputNome, setInputNome]                             = useState("");    // valore del campo di testo (prima di premere Cerca)
  const [filtroStato, setFiltroStato]                         = useState("");    // stato selezionato nel select (filtro lato client)
  // Stati per le azioni sul pannello dettaglio
  const [azioneContro, setAzioneContro]   = useState(null);   // quale form è aperto: null | "controproposta"
  const [invioAzione, setInvioAzione]     = useState(false);   // true mentre l'azione è in corso (disabilita bottoni)
  const [messaggioAzione, setMessaggioAzione] = useState(""); // messaggio di successo dopo un'azione
  const [erroreAzione, setErroreAzione]   = useState("");      // messaggio di errore specifico dell'azione
  const [dataControUtente, setDataControUtente] = useState(""); // valore del campo datetime per la controproposta

  // Carica le prenotazioni al primo render
  // [] vuoto = esegui solo al montaggio, non ad ogni aggiornamento dello stato
  useEffect(() => { caricaPrenotazioni(); }, []);

  // ─────────────────────────────────────────────────────────
  // Carica le prenotazioni dell'utente, opzionalmente filtrate per nome del servizio
  // Viene chiamata: al montaggio, dopo ogni azione, dopo ogni filtro
  // ─────────────────────────────────────────────────────────
  const caricaPrenotazioni = async (nome = "") => {
    setCaricamento(true); setErrore(null);
    try {
      const data = await getPrenotazioniUtente(nome); // GET con query string ?nomeServizio=...
      setPrenotazioni(data);
      setOrdine(null); // l'ordinamento viene resettato ad ogni ricarica
    } catch { setErrore("Errore nel caricamento delle prenotazioni."); }
    finally { setCaricamento(false); }
  };

  // ─────────────────────────────────────────────────────────
  // Riordina le prenotazioni chiamando un endpoint dedicato lato server
  // Chiude il pannello dettaglio per evitare dati obsoleti
  // ─────────────────────────────────────────────────────────
  const applicaOrdinamento = async (nuovoOrdine) => {
    setCaricamento(true); setErrore(null);
    setPrenotazioneSelezionata(null); // chiude il pannello prima di aggiornare i dati
    try {
      const data = await ordinaPrenotazioniUtente(nuovoOrdine); // GET ?ordine=ASC|DESC
      setPrenotazioni(data);
      setOrdine(nuovoOrdine); // aggiorna quale bottone appare "attivo"
    } catch { setErrore("Errore nell'ordinamento."); }
    finally { setCaricamento(false); }
  };

  // ─────────────────────────────────────────────────────────
  // Applica il filtro per nome: copia inputNome in filtroNome (valore "confermato")
  // e ricarica i dati dall'API con il nuovo filtro
  // inputNome = quello che l'utente sta scrivendo
  // filtroNome = quello che è stato effettivamente inviato all'API
  // Questa separazione evita chiamate API ad ogni tasto premuto
  // ─────────────────────────────────────────────────────────
  const handleFiltroNome = () => {
    setFiltroNome(inputNome);
    setPrenotazioneSelezionata(null);
    caricaPrenotazioni(inputNome.trim());
  };

  // Reset completo di tutti i filtri e ricarica della lista originale
  const resetFiltro = () => {
    setInputNome(""); setFiltroNome(""); setFiltroStato("");
    setPrenotazioneSelezionata(null);
    caricaPrenotazioni("");
  };

  // ─────────────────────────────────────────────────────────
  // Gestisce la risposta dell'utente a una controproposta del fornitore
  // accetta=true → stato 2 (Confermata) | accetta=false → stato 0 (Annullata)
  // Dopo 1.5s ricarica la lista e chiude il pannello (setTimeout crea un feedback visivo)
  // ─────────────────────────────────────────────────────────
  const handleRispostaContro = async (accetta) => {
    setInvioAzione(true); setErroreAzione(""); setMessaggioAzione("");
    try {
      await aggiornaStatoPrenotazione({
        codPrenotazione: prenotazioneSelezionata.codPrenotazione,
        nuovoStato: accetta ? 2 : 0, // 2=Confermata, 0=Annullata
      });
      setMessaggioAzione(accetta ? "✅ Controproposta accettata!" : "❌ Prenotazione annullata.");
      setAzioneContro(null);
      // Aspettiamo 1.5s così l'utente legge il messaggio di successo prima che la lista si aggiorni
      setTimeout(() => { caricaPrenotazioni(); setPrenotazioneSelezionata(null); setMessaggioAzione(""); }, 1500);
    } catch { setErroreAzione("Errore durante l'aggiornamento. Riprova."); }
    finally { setInvioAzione(false); }
  };

  // ─────────────────────────────────────────────────────────
  // Invia una controproposta di data dall'utente al fornitore
  // nuovoStato=1 (In attesa) con controProposta = data ISO scelta dall'utente
  // new Date(dataControUtente).toISOString() converte il formato datetime-local in ISO 8601
  // ─────────────────────────────────────────────────────────
  const handleContropropostaUtente = async () => {
    if (!dataControUtente) { setErroreAzione("Inserisci una data alternativa."); return; }   //Se l’utente non ha inserito una data
    setInvioAzione(true); setErroreAzione(""); setMessaggioAzione("");
    try {
      await aggiornaStatoPrenotazione({
        codPrenotazione: prenotazioneSelezionata.codPrenotazione,
        nuovoStato: 1,                                          // rimane "In attesa" ma con nuova data proposta
        controProposta: new Date(dataControUtente).toISOString(), // converte in formato ISO per il backend
      });
      setMessaggioAzione("⚡ Controproposta inviata al fornitore!");
      setAzioneContro(null); setDataControUtente("");
      setTimeout(() => { caricaPrenotazioni(); setPrenotazioneSelezionata(null); setMessaggioAzione(""); }, 1500);
    } catch { setErroreAzione("Errore durante l'invio. Riprova."); }
    finally { setInvioAzione(false); }
  };

  return (
    // Layout a colonna intera: navbar → main → footer
    <div style={{ minHeight: "100vh", backgroundColor: "#f8faf5", display: "flex", flexDirection: "column" }}>
      <Navbar />

      {/* flex: 1 = il main si espande per riempire lo spazio tra navbar e footer */}
      {/* maxWidth + margin auto = centra il contenuto con larghezza massima */}
      <main style={{ flex: 1, padding: "2.5rem 1.5rem", maxWidth: "1200px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>

        {/* ── HEADER: titolo + contatore + bottone nuova prenotazione ── */}
        {/* flexWrap: wrap = su schermi stretti i due elementi vanno a capo */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.75rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "1.75rem", fontWeight: "800", color: "#1a2e1a", margin: 0 }}>📋 Le mie prenotazioni</h1>
            {/* Mostriamo il contatore solo quando il caricamento è terminato */}
            {/* Plurale dinamico: "1 prenotazione" vs "3 prenotazioni" */}
            {!caricamento && <p style={{ color: "#6b7280", fontSize: "0.85rem", margin: "0.25rem 0 0 0" }}>{prenotazioni.length} prenotazion{prenotazioni.length === 1 ? "e" : "i"}</p>}
          </div>
          <button onClick={() => navigate("/tutti-servizi")}
            style={{ padding: "0.6rem 1.25rem", backgroundColor: "#2d6a2d", color: "white", border: "none", borderRadius: "10px", fontWeight: "700", fontSize: "0.875rem", cursor: "pointer" }}>
            + Nuova prenotazione
          </button>
        </div>

        {/* ── BARRA FILTRI + ORDINAMENTO ── */}
        {/* flex + flexWrap: wrap = i filtri si dispongono in riga e vanno a capo su mobile */}
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.75rem", flexWrap: "wrap", alignItems: "flex-end" }}>

          {/* Filtro per nome servizio — l'input aggiorna inputNome, il bottone Cerca lo manda all'API */}
          <div style={{ flex: "1 1 220px" }}>
            <label style={{ fontSize: "0.78rem", fontWeight: "700", color: "#374151", display: "block", marginBottom: "0.35rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>Filtra per servizio</label>
            <input type="text" value={inputNome} onChange={(e) => setInputNome(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleFiltroNome()} // invio con tastiera = stessa funzione del bottone Cerca
              placeholder="Es. Taglio, Visita..."
              style={{ width: "100%", padding: "0.55rem 0.75rem", border: "1.5px solid #d1d5db", borderRadius: "8px", fontSize: "0.875rem", outline: "none", color: "#374151", boxSizing: "border-box" }} />
          </div>

          {/* Filtro per stato — applicato lato client (non recarica l'API, filtra l'array già in memoria) */}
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

          {/* Bottoni Cerca e Reset — Reset appare solo se c'è almeno un filtro attivo */}
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button onClick={handleFiltroNome}
              style={{ padding: "0.55rem 1.1rem", backgroundColor: "#2d6a2d", color: "white", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "0.8rem", cursor: "pointer" }}>
              Cerca
            </button>
            {(inputNome || filtroNome || filtroStato) && (
              <button onClick={resetFiltro}
                style={{ padding: "0.55rem 0.75rem", backgroundColor: "white", color: "#6b7280", border: "1.5px solid #e5e7eb", borderRadius: "8px", fontWeight: "600", fontSize: "0.8rem", cursor: "pointer" }}>
                ✕ Reset
              </button>
            )}
          </div>

          {/* Bottoni di ordinamento — chiamano l'API con ordine ASC o DESC */}
          {/* Il bottone attivo ha bordo e sfondo verde */}
          <div>
            <label style={{ fontSize: "0.78rem", fontWeight: "700", color: "#374151", display: "block", marginBottom: "0.35rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Ordina per data
            </label>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {/* Array di coppie [valore, etichetta] → renderizzato con map per evitare duplicazione codice */}
              {[["ASC", "↑ Prima i più vecchi"], ["DESC", "↓ Prima i più recenti"]].map(([val, lbl]) => (
                <button key={val} onClick={() => applicaOrdinamento(val)}
                  style={{ padding: "0.5rem 0.9rem", border: "1.5px solid", borderColor: ordine === val ? "#2d6a2d" : "#e5e7eb", borderRadius: "8px", backgroundColor: ordine === val ? "#f0fdf4" : "white", color: ordine === val ? "#2d6a2d" : "#6b7280", fontWeight: "600", fontSize: "0.8rem", cursor: "pointer" }}>
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── STATI DI CARICAMENTO / ERRORE / LISTA VUOTA ── */}
        {/* Rendering condizionale: mostriamo solo uno stato alla volta */}

        {/* Spinner di caricamento */}
        {caricamento && (
          <div style={{ textAlign: "center", padding: "4rem", color: "#9ca3af" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>⏳</div>
            <p>Caricamento prenotazioni...</p>
          </div>
        )}

        {/* Errore di caricamento */}
        {errore && (
          <div style={{ padding: "1rem", borderRadius: "10px", backgroundColor: "#fee2e2", color: "#991b1b", border: "1px solid #fecaca", fontSize: "0.875rem", marginBottom: "1.5rem" }}>✕ {errore}</div>
        )}

        {/* Stato vuoto — mostrato quando il caricamento è finito, non c'è errore, e la lista è vuota */}
        {!caricamento && !errore && prenotazioni.length === 0 && (
          <div style={{ textAlign: "center", padding: "4rem 2rem", color: "#6b7280" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📭</div>
            <p style={{ fontSize: "1.1rem", fontWeight: "600", color: "#374151" }}>Nessuna prenotazione trovata</p>
            <p style={{ fontSize: "0.875rem" }}>Prenota un servizio per iniziare!</p>
          </div>
        )}

        {/* ── LISTA + PANNELLO DETTAGLIO (fianco a fianco) ── */}
        {/* Mostrati solo quando c'è almeno una prenotazione */}
        {!caricamento && prenotazioni.length > 0 && (
          <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>

            {/* Lista prenotazioni — si restringe a 52% quando il pannello è aperto */}
            {/* flex: "0 0 52%" = larghezza fissa 52% | flex: 1 = occupa tutto lo spazio disponibile */}
            <div style={{
              flex: prenotazioneSelezionata ? "0 0 52%" : "1",
              display: "flex", flexDirection: "column", gap: "0.875rem",
            }}>
              {/* Filtro se nn è stato selezionato alcun stato vengono mostrate tutte se è stato selezione un stato solo quell */}
              {prenotazioni.filter(p => filtroStato === "" || p.stato === parseInt(filtroStato)).map((p) => {
                const stato = getStatoConfig(p.stato);
                // true se questa card è quella attualmente aperta nel pannello
                const selezionata = prenotazioneSelezionata?.codPrenotazione === p.codPrenotazione;
                return (
                  // Click sulla card: apre il pannello se non era selezionata, lo chiude se lo era (toggle)
                  <div key={p.codPrenotazione}
                    onClick={() => setPrenotazioneSelezionata(selezionata ? null : p)}
                    style={{
                      backgroundColor: "white", borderRadius: "14px", padding: "1.25rem",
                      // Bordo verde = selezionata | bordo grigio = non selezionata
                      border: selezionata ? "2px solid #2d6a2d" : "2px solid #e5e7eb",
                      boxShadow: selezionata ? "0 4px 16px rgba(45,106,45,0.15)" : "0 1px 4px rgba(0,0,0,0.06)",
                      cursor: "pointer", transition: "all 0.2s",
                      display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap",
                    }}
                    // Hover gestito direttamente con JS su e.currentTarget (non con Tailwind perché usiamo style inline)
                    onMouseOver={(e) => { if (!selezionata) e.currentTarget.style.borderColor = "#86b886"; }}
                    onMouseOut={(e) => { if (!selezionata) e.currentTarget.style.borderColor = "#e5e7eb"; }}
                  >
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <p style={{ margin: "0 0 0.25rem 0", fontWeight: "800", fontSize: "1rem", color: "#111827" }}>{p.nomeServizio || "Servizio"}</p>
                      <p style={{ margin: 0, fontSize: "0.82rem", color: "#6b7280" }}>
                        {p.nomeFornitore} {p.cognomeFornitore} · 📅 {formatData(p.dataErogazione)}
                      </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      {/* Badge stato colorato */}
                      <span style={{ backgroundColor: stato.bg, color: stato.text, padding: "0.3rem 0.75rem", borderRadius: "999px", fontSize: "0.78rem", fontWeight: "700" }}>
                        {stato.emoji} {stato.label}
                      </span>
                      {/* Freccia: ▲ = pannello aperto | ▼ = pannello chiuso */}
                      <span style={{ color: selezionata ? "#2d6a2d" : "#9ca3af", fontSize: "1rem" }}>
                        {selezionata ? "▲" : "▼"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── PANNELLO DETTAGLIO ── */}
            {/* Mostrato solo se c'è una prenotazione selezionata */}
            {/* IIFE (() => { ... })() = funzione anonima invocata immediatamente
                Usata per poter dichiarare variabili locali (p, stato) dentro il JSX */}
            {prenotazioneSelezionata && (() => {
              const p = prenotazioneSelezionata;
              const stato = getStatoConfig(p.stato);
              return (
                <div style={{ flex: "0 0 45%", backgroundColor: "white", borderRadius: "16px", padding: "2rem", border: "2px solid #e5e7eb", boxShadow: "0 4px 20px rgba(0,0,0,0.07)", display: "flex", flexDirection: "column", gap: "1.25rem", position: "sticky", top: "1rem" }}>
                  {/* position: sticky + top: 1rem = il pannello rimane visibile mentre si scrolla la lista */}

                  {/* Header: nome servizio + numero prenotazione + bottone X per chiudere */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: "800", color: "#111827" }}>{p.nomeServizio || "Servizio"}</h2>
                      <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.82rem", color: "#6b7280" }}>Prenotazione #{p.codPrenotazione}</p>
                    </div>
                    {/* Il bottone X resetta anche tutti gli stati del pannello azioni */}
                    <button onClick={() => { setPrenotazioneSelezionata(null); setAzioneContro(null); setMessaggioAzione(""); setErroreAzione(""); setDataControUtente(""); }}
                      style={{ background: "#f3f4f6", border: "none", borderRadius: "8px", width: "32px", height: "32px", cursor: "pointer", fontSize: "1rem", color: "#6b7280", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
                  </div>

                  {/* Badge stato — borderRadius: "999px" crea la forma a pillola */}
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: stato.bg, color: stato.text, padding: "0.5rem 1rem", borderRadius: "999px", fontWeight: "700", fontSize: "0.9rem", alignSelf: "flex-start" }}>
                    {stato.emoji} {stato.label}
                  </div>

                  {/* Separatore orizzontale */}
                  <div style={{ height: "1px", backgroundColor: "#f3f4f6" }} />

                  {/* Lista dettagli — costruita come array di oggetti e renderizzata con map
                      Evita di ripetere lo stesso markup per ogni campo */}
                  {[
                    { label: "Data erogazione", valore: formatData(p.dataErogazione) },
                    { label: "Indirizzo", valore: p.indirizzoErogazione },
                    { label: "Email familiare", valore: p.emailFamiliare || "—" },
                    { label: "Fornitore", valore: `${p.nomeFornitore || ""} ${p.cognomeFornitore || ""}`.trim() || "—" },
                    { label: "Email fornitore", valore: p.emailFornitore || "—" },
                    { label: "Telefono fornitore", valore: p.telefonoFornitore || "—" },
                  ].map(({ label, valore }) => (
                    <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #f3f4f6", paddingBottom: "0.6rem", gap: "1rem" }}>
                      <span style={{ fontSize: "0.82rem", color: "#6b7280", fontWeight: "600", flexShrink: 0 }}>{label}</span>
                      <span style={{ fontSize: "0.85rem", color: "#111827", fontWeight: "700", textAlign: "right" }}>{valore}</span>
                    </div>
                  ))}

                  {/* Messaggi di feedback azione (successo o errore) */}
                  {/* Il colore del box cambia in base al contenuto del messaggio (emoji come discriminante) */}
                  {messaggioAzione && (
                    <p style={{ margin: 0, padding: "0.75rem", borderRadius: "8px", backgroundColor: messaggioAzione.startsWith("✅") || messaggioAzione.startsWith("⚡") ? "#dcfce7" : "#fee2e2", color: messaggioAzione.startsWith("✅") || messaggioAzione.startsWith("⚡") ? "#166534" : "#991b1b", fontSize: "0.85rem", fontWeight: "600" }}>
                      {messaggioAzione}
                    </p>
                  )}
                  {erroreAzione && (
                    <p style={{ margin: 0, padding: "0.75rem", borderRadius: "8px", backgroundColor: "#fee2e2", color: "#991b1b", fontSize: "0.85rem" }}>✕ {erroreAzione}</p>
                  )}

                  {/* ── CASO 1: IN ATTESA senza controproposta ──
                      L'utente può: proporre una data alternativa OPPURE annullare direttamente */}
                  {p.stato === 1 && !p.controProposta && (
                    <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      <p style={{ fontSize: "0.75rem", fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>Gestisci prenotazione</p>
                      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                        {/* Toggle: se già aperto lo chiude, altrimenti lo apre */}
                        <button onClick={() => { setAzioneContro(azioneContro === "controproposta" ? null : "controproposta"); setErroreAzione(""); setDataControUtente(""); }}
                          style={{ flex: 1, padding: "0.65rem", border: "2px solid", borderColor: azioneContro === "controproposta" ? "#92400e" : "#fcd34d", borderRadius: "8px", backgroundColor: azioneContro === "controproposta" ? "#fef3c7" : "white", color: "#92400e", fontWeight: "700", fontSize: "0.85rem", cursor: "pointer" }}>
                          ⚡ Proponi data alternativa
                        </button>
                        {/* Annullamento diretto senza form aggiuntivo */}
                        <button onClick={() => handleRispostaContro(false)} disabled={invioAzione}
                          style={{ flex: 1, padding: "0.65rem", border: "2px solid #fca5a5", borderRadius: "8px", backgroundColor: "white", color: "#991b1b", fontWeight: "700", fontSize: "0.85rem", cursor: invioAzione ? "not-allowed" : "pointer" }}>
                          ❌ Annulla prenotazione
                        </button>
                      </div>
                      {/* Form controproposta — visibile solo se azioneContro === "controproposta" */}
                      {azioneContro === "controproposta" && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", backgroundColor: "#fef3c7", borderRadius: "10px", padding: "1rem" }}>
                          <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "#92400e", textTransform: "uppercase", letterSpacing: "0.04em" }}>Data alternativa *</label>
                          {/* type="datetime-local" → input nativo con selettore data + ora */}
                          <input type="datetime-local" value={dataControUtente} onChange={(e) => setDataControUtente(e.target.value)}
                            style={{ padding: "0.6rem 0.85rem", border: "1.5px solid #fcd34d", borderRadius: "8px", fontSize: "0.875rem", outline: "none", color: "#374151" }} />
                          <button onClick={handleContropropostaUtente} disabled={invioAzione}
                            style={{ padding: "0.65rem", border: "none", borderRadius: "8px", backgroundColor: invioAzione ? "#9ca3af" : "#92400e", color: "white", fontWeight: "700", fontSize: "0.85rem", cursor: invioAzione ? "not-allowed" : "pointer" }}>
                            {invioAzione ? "Invio..." : "Invia proposta al fornitore"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── CASO 2: IN ATTESA con controproposta del fornitore ──
                      Il fornitore ha proposto una data diversa; l'utente può: accettare, controproporre o rifiutare */}
                  {p.stato === 1 && p.controProposta && (
                    <div style={{ backgroundColor: "#fef3c7", border: "1px solid #fcd34d", borderRadius: "10px", padding: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      <p style={{ margin: 0, fontSize: "0.78rem", fontWeight: "700", color: "#92400e", textTransform: "uppercase" }}>⚡ Controproposta del fornitore</p>
                      {/* Mostriamo la data alternativa proposta dal fornitore in formato leggibile */}
                      <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: "700", color: "#92400e" }}>{formatData(p.controProposta)}</p>
                      <p style={{ margin: 0, fontSize: "0.82rem", color: "#78350f" }}>Puoi accettare questa data, proporre una alternativa o annullare.</p>
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                        <button onClick={() => handleRispostaContro(true)} disabled={invioAzione}
                          style={{ flex: 1, padding: "0.6rem", border: "none", borderRadius: "8px", backgroundColor: invioAzione ? "#86b886" : "#2d6a2d", color: "white", fontWeight: "700", fontSize: "0.82rem", cursor: invioAzione ? "not-allowed" : "pointer" }}>
                          ✅ Accetta
                        </button>
                        <button onClick={() => { setAzioneContro(azioneContro === "controproposta" ? null : "controproposta"); setErroreAzione(""); setDataControUtente(""); }} disabled={invioAzione}
                          style={{ flex: 1, padding: "0.6rem", border: "2px solid #92400e", borderRadius: "8px", backgroundColor: azioneContro === "controproposta" ? "#fde68a" : "white", color: "#92400e", fontWeight: "700", fontSize: "0.82rem", cursor: "pointer" }}>
                          ⚡ Controproponi
                        </button>
                        <button onClick={() => handleRispostaContro(false)} disabled={invioAzione}
                          style={{ flex: 1, padding: "0.6rem", border: "2px solid #fca5a5", borderRadius: "8px", backgroundColor: "white", color: "#991b1b", fontWeight: "700", fontSize: "0.82rem", cursor: invioAzione ? "not-allowed" : "pointer" }}>
                          ❌ Rifiuta
                        </button>
                      </div>
                      {azioneContro === "controproposta" && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                          <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "#92400e", textTransform: "uppercase", letterSpacing: "0.04em" }}>La tua data alternativa *</label>
                          <input type="datetime-local" value={dataControUtente} onChange={(e) => setDataControUtente(e.target.value)}
                            style={{ padding: "0.6rem 0.85rem", border: "1.5px solid #fcd34d", borderRadius: "8px", fontSize: "0.875rem", outline: "none", color: "#374151" }} />
                          <button onClick={handleContropropostaUtente} disabled={invioAzione}
                            style={{ padding: "0.65rem", border: "none", borderRadius: "8px", backgroundColor: invioAzione ? "#9ca3af" : "#92400e", color: "white", fontWeight: "700", fontSize: "0.85rem", cursor: invioAzione ? "not-allowed" : "pointer" }}>
                            {invioAzione ? "Invio..." : "Invia proposta"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── CASO 3: CONFERMATA ── L'utente può ancora annullare se vuole */}
                  {p.stato === 2 && (
                    <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      <p style={{ fontSize: "0.75rem", fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>Vuoi annullare?</p>
                      <button onClick={() => handleRispostaContro(false)} disabled={invioAzione}
                        style={{ padding: "0.65rem", border: "2px solid #fca5a5", borderRadius: "8px", backgroundColor: "white", color: "#991b1b", fontWeight: "700", fontSize: "0.85rem", cursor: invioAzione ? "not-allowed" : "pointer" }}>
                        ❌ Annulla prenotazione confermata
                      </button>
                    </div>
                  )}

                  {/* ── CASO 4: ANNULLATA ── Nessuna azione possibile, solo messaggio informativo */}
                  {p.stato === 0 && (
                    <p style={{ margin: 0, fontSize: "0.875rem", color: "#6b7280", backgroundColor: "#f9fafb", padding: "0.875rem", borderRadius: "10px", textAlign: "center" }}>
                      Questa prenotazione è stata annullata.
                    </p>
                  )}

                </div>
              );
            })()}
          </div>
        )}

      </main>
      <Footer />
    </div>
  );
}

export default MiePrenotazioniAnziano;
