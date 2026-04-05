// ============================================================
// Servizi.jsx — Pagina risultati ricerca servizi (lato anziano)
// Flusso principale:
//   1. L'utente arriva da una ricerca con parametro URL ?cerca=...
//   2. La pagina mostra i risultati in una griglia di card
//   3. "Vedi dettagli" → apre un pannello laterale sticky
//   4. "Prenota" nel pannello → apre un modal con il form di prenotazione
// ============================================================

import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom"; // per leggere e scrivere i parametri URL
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ricercaServizi, creaPrenotazione } from "../api/authApi";

// ─────────────────────────────────────────────────────────
// FUNZIONE HELPER: categoriaColore
// Data la categoria di un servizio (stringa), restituisce
// un oggetto { bg, text } con i colori del badge colorato.
// Se la categoria non è mappata, usa un grigio neutro come fallback.
// ─────────────────────────────────────────────────────────
const categoriaColore = (cat) => {
  const mappa = {
    badante:        { bg: "#fef3c7", text: "#92400e" }, // giallo ambra
    medico:         { bg: "#dbeafe", text: "#1e40af" }, // blu
    infermiere:     { bg: "#e0f2fe", text: "#0369a1" }, // azzurro
    fisioterapista: { bg: "#f3e8ff", text: "#7e22ce" }, // viola
    artigiano:      { bg: "#fce7f3", text: "#9d174d" }, // rosa
    pulizie:        { bg: "#dcfce7", text: "#166534" }, // verde
  };
  // cat?.toLowerCase() usa optional chaining: se cat è undefined non crasha
  return mappa[cat?.toLowerCase()] || { bg: "#f1f5f9", text: "#475569" };
};

// ============================================================
// SOTTO-COMPONENTE: ModalPrenotazione
// Modal (finestra sovrapposta) con il form per prenotare un servizio.
// Riceve:
//   - servizio: l'oggetto servizio da prenotare
//   - onChiudi: funzione da chiamare per chiudere il modal
//   - onSuccess: funzione da chiamare dopo una prenotazione riuscita
// ============================================================
function ModalPrenotazione({ servizio, onChiudi, onSuccess }) {
  // Stato del form: tre campi, di cui emailFamiliare è opzionale
  const [form, setForm] = useState({
    dataErogazione: "",       // data e ora del servizio (datetime-local)
    indirizzoErogazione: "",  // dove verrà erogato il servizio
    emailFamiliare: "",       // email di un familiare da notificare (facoltativo)
  });

  // true mentre la chiamata API è in corso → disabilita il bottone conferma
  const [invio, setInvio] = useState(false);

  // Messaggio di errore da mostrare nel modal
  const [errore, setErrore] = useState("");

  // ── Funzione di invio prenotazione ──
  const handleSubmit = async () => {
    // Validazione: data e indirizzo sono obbligatori
    if (!form.dataErogazione || !form.indirizzoErogazione.trim()) {
      setErrore("Data e indirizzo sono obbligatori.");
      return;
    }

    setInvio(true);
    setErrore("");

    try {
      // Chiamata API per creare la prenotazione.
      // new Date(...).toISOString() converte la data dal formato del browser
      // al formato ISO 8601 atteso dal backend (es. "2024-06-15T10:30:00.000Z").
      await creaPrenotazione({
        dataErogazione: new Date(form.dataErogazione).toISOString(),
        indirizzoErogazione: form.indirizzoErogazione,
        emailFamiliare: form.emailFamiliare || null, // null se non compilato
        codServizio: servizio.codServizio,
        codiceFiscaleFornitore: servizio.codiceFiscaleFornitore,
      });

      // Prenotazione riuscita → notifica il componente padre
      onSuccess();

    } catch {
      setErrore("Errore durante la prenotazione. Riprova.");
    } finally {
      setInvio(false); // riabilita il bottone in ogni caso
    }
  };

  return (
    /*
      Overlay scuro che copre tutta la pagina (position: fixed, inset: 0).
      zIndex: 1000 assicura che il modal sia sopra tutto il resto.
      Click sull'overlay NON chiude il modal (comportamento intenzionale).
    */
    <div style={{
      position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: "1rem",
    }}>
      {/* Finestra bianca del modal */}
      <div style={{
        backgroundColor: "white", borderRadius: "18px",
        padding: "2rem", width: "100%", maxWidth: "480px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
        display: "flex", flexDirection: "column", gap: "1.25rem",
      }}>

        {/* Header: titolo + bottone × per chiudere */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: "800", color: "#111827" }}>
              📅 Prenota servizio
            </h2>
            {/* Nome del servizio come sottotitolo */}
            <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.82rem", color: "#6b7280" }}>
              {servizio.nomeServizio}
            </p>
          </div>
          {/* Bottone di chiusura */}
          <button onClick={onChiudi}
            style={{ background: "#f3f4f6", border: "none", borderRadius: "8px", width: "32px", height: "32px", cursor: "pointer", fontSize: "1rem", color: "#6b7280" }}>
            ×
          </button>
        </div>

        {/* Linea divisoria orizzontale */}
        <div style={{ height: "1px", backgroundColor: "#f3f4f6" }} />

        {/* ── Campo: data e ora ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "#374151", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Data e ora erogazione *
          </label>
          {/*
            type="datetime-local" mostra un selettore per data + ora senza fuso orario.
            Aggiornamento: usa spread (...form) per aggiornare solo dataErogazione.
          */}
          <input
            type="datetime-local"
            value={form.dataErogazione}
            onChange={(e) => setForm({ ...form, dataErogazione: e.target.value })}
            style={{ padding: "0.6rem 0.85rem", border: "1.5px solid #d1d5db", borderRadius: "8px", fontSize: "0.875rem", outline: "none", color: "#374151" }}
          />
        </div>

        {/* ── Campo: indirizzo ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "#374151", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Indirizzo erogazione *
          </label>
          <input
            type="text"
            placeholder="Es. Via Roma 1, Milano"
            value={form.indirizzoErogazione}
            onChange={(e) => setForm({ ...form, indirizzoErogazione: e.target.value })}
            style={{ padding: "0.6rem 0.85rem", border: "1.5px solid #d1d5db", borderRadius: "8px", fontSize: "0.875rem", outline: "none", color: "#374151" }}
          />
        </div>

        {/* ── Campo: email familiare (opzionale) ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "#374151", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Email familiare <span style={{ fontWeight: "400", color: "#9ca3af" }}>(opzionale)</span>
          </label>
          <input
            type="email"
            placeholder="email@esempio.com"
            value={form.emailFamiliare}
            onChange={(e) => setForm({ ...form, emailFamiliare: e.target.value })}
            style={{ padding: "0.6rem 0.85rem", border: "1.5px solid #d1d5db", borderRadius: "8px", fontSize: "0.875rem", outline: "none", color: "#374151" }}
          />
        </div>

        {/* Messaggio di errore — visibile solo se errore è non vuoto */}
        {errore && (
          <p style={{ margin: 0, padding: "0.75rem", backgroundColor: "#fee2e2", color: "#991b1b", borderRadius: "8px", fontSize: "0.85rem" }}>
            ✕ {errore}
          </p>
        )}

        {/* Bottoni Annulla / Conferma */}
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button onClick={onChiudi}
            style={{ flex: 1, padding: "0.75rem", border: "1.5px solid #d1d5db", borderRadius: "10px", backgroundColor: "white", color: "#374151", fontWeight: "600", fontSize: "0.875rem", cursor: "pointer" }}>
            Annulla
          </button>
          {/*
            disabled={invio} → non cliccabile durante l'invio.
            Il colore di sfondo cambia visivamente per indicare lo stato disabled.
          */}
          <button onClick={handleSubmit} disabled={invio}
            style={{ flex: 2, padding: "0.75rem", border: "none", borderRadius: "10px", backgroundColor: invio ? "#86b886" : "#2d6a2d", color: "white", fontWeight: "700", fontSize: "0.9rem", cursor: invio ? "not-allowed" : "pointer" }}>
            {invio ? "Invio in corso..." : "✅ Conferma prenotazione"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COMPONENTE PRINCIPALE: Servizi
// Gestisce la ricerca, la visualizzazione dei risultati,
// il pannello dettaglio e l'apertura del modal prenotazione.
// ============================================================
function Servizi() {
  /*
    useSearchParams: hook di React Router per leggere/scrivere i parametri URL.
    Es. se l'URL è /servizi?cerca=medico, cercaParam vale "medico".
    setSearchParams permette di aggiornare l'URL senza ricaricare la pagina.
  */
  const [searchParams, setSearchParams] = useSearchParams();
  const cercaParam = searchParams.get("cerca") || ""; // legge il parametro "cerca" dall'URL

  const [risultati, setRisultati]                     = useState([]);       // array di servizi trovati
  const [caricamento, setCaricamento]                 = useState(false);    // stato di caricamento ricerca
  const [errore, setErrore]                           = useState(null);     // eventuale errore di rete
  const [testoInput, setTestoInput]                   = useState(cercaParam); // testo nella barra di ricerca
  const [servizioSelezionato, setServizioSelezionato] = useState(null);     // servizio con pannello aperto
  const [showModal, setShowModal]                     = useState(false);    // visibilità del modal prenotazione
  const [modalKey, setModalKey]                       = useState(0);        // chiave per resettare il modal (vedi sotto)
  const [successoMsg, setSuccessoMsg]                 = useState("");       // messaggio di successo dopo prenotazione

  // ── Effetto: si riesegue ogni volta che cambia il parametro URL "cerca" ──
  // Sincronizza il testo dell'input con l'URL e lancia automaticamente la ricerca.
  useEffect(() => {
    setTestoInput(cercaParam);          // aggiorna il testo nella barra
    setServizioSelezionato(null);       // chiude il pannello dettaglio
    setSuccessoMsg("");                 // resetta il messaggio di successo
    if (cercaParam.trim()) lanciaRicerca(cercaParam); // cerca solo se il parametro non è vuoto
    else setRisultati([]);              // altrimenti svuota i risultati
  }, [cercaParam]); // dipendenza: scatta ogni volta che cercaParam cambia

  // ── Funzione: lancia la ricerca chiamando l'API ──
  const lanciaRicerca = async (testo) => {
    setCaricamento(true); setErrore(null);
    try { setRisultati(await ricercaServizi(testo)); }
    catch { setErrore("Errore durante la ricerca. Riprova."); setRisultati([]); }
    finally { setCaricamento(false); }
  };

  // ── Funzione: gestisce la ricerca dalla barra interna (tasto Invio) ──
  // Aggiorna il parametro URL invece di chiamare direttamente l'API:
  // il cambio di URL triggera l'useEffect sopra, che poi chiama lanciaRicerca.
  const handleRicercaInterna = (e) => {
    if (e.key === "Enter" && testoInput.trim()) {
      setServizioSelezionato(null);
      setSuccessoMsg("");
      setSearchParams({ cerca: testoInput.trim() }); // aggiorna URL → scatta useEffect
    }
  };

  // ── Funzione: callback dopo una prenotazione riuscita ──
  const handleSuccessoPrenotazione = () => {
    setShowModal(false); // chiude il modal
    setSuccessoMsg("✅ Prenotazione avvenuta con successo! Attendi la conferma del fornitore.");
  };

  // ─── RENDER ───
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8faf5", display: "flex", flexDirection: "column" }}>
      <Navbar />

      {/*
        Modal prenotazione: renderizzato solo se showModal è true E un servizio è selezionato.
        key={modalKey}: ogni volta che modalKey cambia, React distrugge e ricrea il componente,
        resettando lo stato interno del form. Questo evita che i dati di una prenotazione
        precedente restino visibili aprendo il modal una seconda volta.
      */}
      {showModal && servizioSelezionato && (
        <ModalPrenotazione
          key={modalKey}
          servizio={servizioSelezionato}
          onChiudi={() => setShowModal(false)}
          onSuccess={handleSuccessoPrenotazione}
        />
      )}

      <main style={{ flex: 1, padding: "2.5rem 1.5rem", maxWidth: "1200px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>

        {/* ── Header con titolo e conteggio risultati ── */}
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: "800", color: "#1a2e1a", margin: "0 0 0.25rem 0" }}>
            Risultati ricerca
          </h1>
          {/* Mostra il numero di risultati solo se c'è un termine di ricerca */}
          {cercaParam && (
            <p style={{ color: "#6b7280", fontSize: "0.9rem", margin: 0 }}>
              {caricamento ? "Ricerca in corso..." : `${risultati.length} risultat${risultati.length === 1 ? "o" : "i"} per `}
              {/* Plurale italiano: "risultato" o "risultati" in base al count */}
              {!caricamento && <strong style={{ color: "#1a2e1a" }}>"{cercaParam}"</strong>}
            </p>
          )}
        </div>

        {/* ── Barra di ricerca interna ── */}
        {/* Permette di fare nuove ricerche senza tornare alla home */}
        <div style={{ marginBottom: "2rem", maxWidth: "480px" }}>
          <div style={{ display: "flex", alignItems: "center", border: "2px solid #d1d5db", borderRadius: "999px", padding: "0.5rem 1rem", backgroundColor: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <span style={{ marginRight: "0.5rem" }}>🔍</span>
            <input type="text" value={testoInput}
              onChange={(e) => setTestoInput(e.target.value)}
              onKeyDown={handleRicercaInterna} // cerca quando si preme Invio
              placeholder="Cerca per nome o categoria..."
              style={{ flex: 1, border: "none", outline: "none", fontSize: "0.9rem", color: "#374151", backgroundColor: "transparent" }} />
            {/* Bottone × per cancellare la ricerca e tornare allo stato vuoto */}
            {testoInput && (
              <button onClick={() => { setTestoInput(""); setSearchParams({}); setRisultati([]); setServizioSelezionato(null); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: "1.1rem" }}>×</button>
            )}
          </div>
          <p style={{ fontSize: "0.75rem", color: "#9ca3af", marginTop: "0.4rem", paddingLeft: "1rem" }}>Premi Invio per cercare</p>
        </div>

        {/* ── Messaggio di successo prenotazione ── */}
        {successoMsg && (
          <div style={{ padding: "1rem 1.25rem", borderRadius: "10px", backgroundColor: "#dcfce7", color: "#166534", border: "1px solid #bbf7d0", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
            {successoMsg}
          </div>
        )}

        {/* ── Stato: caricamento in corso ── */}
        {caricamento && (
          <div style={{ textAlign: "center", padding: "4rem", color: "#9ca3af" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>⏳</div>
            <p style={{ fontWeight: "500" }}>Ricerca in corso...</p>
          </div>
        )}

        {/* ── Stato: errore di rete ── */}
        {errore && (
          <div style={{ padding: "1rem 1.25rem", borderRadius: "10px", backgroundColor: "#fee2e2", color: "#991b1b", border: "1px solid #fecaca", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
            ✕ {errore}
          </div>
        )}

        {/* ── Stato: ricerca senza risultati ── */}
        {!caricamento && !errore && cercaParam && risultati.length === 0 && (
          <div style={{ textAlign: "center", padding: "4rem 2rem", color: "#6b7280" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔎</div>
            <p style={{ fontSize: "1.1rem", fontWeight: "600", color: "#374151", marginBottom: "0.5rem" }}>Nessun risultato trovato</p>
            <p style={{ fontSize: "0.875rem" }}>Prova con un termine diverso</p>
          </div>
        )}

        {/* ── Stato: pagina aperta senza termine di ricerca ── */}
        {!caricamento && !cercaParam && (
          <div style={{ textAlign: "center", padding: "4rem 2rem", color: "#6b7280" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔍</div>
            <p style={{ fontSize: "1.1rem", fontWeight: "600", color: "#374151", marginBottom: "0.5rem" }}>Cerca un servizio</p>
            <p style={{ fontSize: "0.875rem" }}>Usa la barra di ricerca per trovare servizi per nome o categoria</p>
          </div>
        )}

        {/*
          ── Layout principale: griglia card + pannello dettaglio ──
          Mostrato solo quando ci sono risultati e il caricamento è finito.
          Usa flexbox:
            - se nessun servizio è selezionato: la griglia occupa tutto lo spazio (flex: 1)
            - se un servizio è selezionato: griglia al 52%, pannello al 45%
        */}
        {!caricamento && risultati.length > 0 && (
          <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>

            {/* ── Griglia delle card servizi ── */}
            <div style={{
              flex: servizioSelezionato ? "0 0 52%" : "1",
              display: "grid",
              // auto-fill: quante colonne entrano nello spazio disponibile
              gridTemplateColumns: servizioSelezionato ? "1fr" : "repeat(auto-fill, minmax(300px, 1fr))",
              gap: "1.25rem",
            }}>
              {risultati.map((s) => {
                const colori = categoriaColore(s.categoria);
                // true se questa card è il servizio attualmente selezionato
                const selezionato = servizioSelezionato?.codServizio === s.codServizio;
                return (
                  <div key={s.codServizio}
                    style={{
                      backgroundColor: "white", borderRadius: "14px", padding: "1.25rem",
                      // bordo verde se selezionato, grigio altrimenti
                      border: selezionato ? "2px solid #2d6a2d" : "2px solid #e5e7eb",
                      boxShadow: selezionato ? "0 4px 16px rgba(45,106,45,0.15)" : "0 1px 4px rgba(0,0,0,0.06)",
                      transition: "all 0.2s", display: "flex", flexDirection: "column", gap: "0.6rem",
                    }}
                    // Effetto hover manuale: non applicato se la card è già selezionata
                    onMouseOver={(e) => { if (!selezionato) { e.currentTarget.style.border = "2px solid #86b886"; e.currentTarget.style.transform = "translateY(-2px)"; } }}
                    onMouseOut={(e) => { if (!selezionato) { e.currentTarget.style.border = "2px solid #e5e7eb"; e.currentTarget.style.transform = "translateY(0)"; } }}
                  >
                    {/* Badge colorato con la categoria */}
                    <span style={{ display: "inline-block", backgroundColor: colori.bg, color: colori.text, fontSize: "0.7rem", fontWeight: "700", padding: "0.2rem 0.65rem", borderRadius: "999px", textTransform: "uppercase", letterSpacing: "0.05em", alignSelf: "flex-start" }}>
                      {s.categoria}
                    </span>

                    <h3 style={{ fontSize: "1rem", fontWeight: "800", color: "#111827", margin: 0, lineHeight: "1.3" }}>{s.nomeServizio}</h3>
                    <p style={{ fontSize: "0.8rem", color: "#6b7280", margin: 0 }}>📍 {s.cittaErogazione}</p>

                    <div style={{ height: "1px", backgroundColor: "#f3f4f6" }} />

                    {/* Tariffa e durata */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "1.1rem", fontWeight: "800", color: "#2d6a2d" }}>
                        €{s.tariffaBase}<span style={{ fontSize: "0.75rem", fontWeight: "500", color: "#6b7280" }}>/ora</span>
                      </span>
                      <span style={{ fontSize: "0.75rem", color: "#9ca3af", backgroundColor: "#f9fafb", padding: "0.2rem 0.6rem", borderRadius: "6px" }}>⏱ {s.durataStimata} min</span>
                    </div>

                    {/*
                      Bottone toggle: apre o chiude il pannello dettaglio.
                      Se la card è già selezionata → chiude (setServizioSelezionato(null))
                      Se non è selezionata → apre (setServizioSelezionato(s))
                    */}
                    <button
                      onClick={() => { setServizioSelezionato(selezionato ? null : s); setSuccessoMsg(""); }}
                      style={{
                        marginTop: "0.25rem", padding: "0.55rem", border: "none", borderRadius: "8px",
                        backgroundColor: selezionato ? "#f3f4f6" : "#2d6a2d",
                        color: selezionato ? "#374151" : "white",
                        fontWeight: "700", fontSize: "0.82rem", cursor: "pointer", transition: "background-color 0.2s",
                      }}
                    >
                      {selezionato ? "✕ Chiudi dettagli" : "👁 Vedi dettagli"}
                    </button>
                  </div>
                );
              })}
            </div>

            {/*
              ── Pannello dettaglio (sticky) ──
              Visibile solo se un servizio è selezionato.
              position: sticky + top: 1rem → rimane visibile scorrendo la lista.
            */}
            {servizioSelezionato && (
              <div style={{
                flex: "0 0 45%", backgroundColor: "white", borderRadius: "16px",
                padding: "2rem", border: "2px solid #e5e7eb",
                boxShadow: "0 4px 20px rgba(0,0,0,0.07)",
                display: "flex", flexDirection: "column", gap: "1.25rem",
                position: "sticky", top: "1rem", // rimane fisso durante lo scroll
              }}>

                {/* Header: categoria + nome + bottone chiudi */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <span style={{ display: "inline-block", backgroundColor: categoriaColore(servizioSelezionato.categoria).bg, color: categoriaColore(servizioSelezionato.categoria).text, fontSize: "0.7rem", fontWeight: "700", padding: "0.2rem 0.6rem", borderRadius: "999px", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>
                      {servizioSelezionato.categoria}
                    </span>
                    <h2 style={{ fontSize: "1.4rem", fontWeight: "800", color: "#111827", margin: 0 }}>
                      {servizioSelezionato.nomeServizio}
                    </h2>
                  </div>
                  {/* Bottone × per chiudere il pannello */}
                  <button onClick={() => setServizioSelezionato(null)}
                    style={{ background: "#f3f4f6", border: "none", borderRadius: "8px", width: "32px", height: "32px", cursor: "pointer", fontSize: "1rem", color: "#6b7280", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    ×
                  </button>
                </div>

                {/* Chips informativi: tariffa, durata, città */}
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                  <div style={{ backgroundColor: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "10px", padding: "0.5rem 0.875rem" }}>
                    <div style={{ fontSize: "0.7rem", color: "#6b7280", fontWeight: "600" }}>TARIFFA</div>
                    <div style={{ fontSize: "1.1rem", fontWeight: "800", color: "#2d6a2d" }}>€{servizioSelezionato.tariffaBase}/ora</div>
                  </div>
                  <div style={{ backgroundColor: "#f8faff", border: "1px solid #dbeafe", borderRadius: "10px", padding: "0.5rem 0.875rem" }}>
                    <div style={{ fontSize: "0.7rem", color: "#6b7280", fontWeight: "600" }}>DURATA</div>
                    <div style={{ fontSize: "1.1rem", fontWeight: "800", color: "#1e40af" }}>{servizioSelezionato.durataStimata} min</div>
                  </div>
                  <div style={{ backgroundColor: "#fefce8", border: "1px solid #fef08a", borderRadius: "10px", padding: "0.5rem 0.875rem" }}>
                    <div style={{ fontSize: "0.7rem", color: "#6b7280", fontWeight: "600" }}>CITTÀ</div>
                    <div style={{ fontSize: "1rem", fontWeight: "700", color: "#92400e" }}>{servizioSelezionato.cittaErogazione}</div>
                  </div>
                </div>

                {/* Descrizione del servizio */}
                <div>
                  <p style={{ fontSize: "0.75rem", fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Descrizione</p>
                  <p style={{ fontSize: "0.9rem", color: "#374151", lineHeight: "1.7", backgroundColor: "#f9fafb", borderRadius: "10px", padding: "1rem", margin: 0 }}>
                    {servizioSelezionato.descrizione}
                  </p>
                </div>

                <div style={{ height: "1px", backgroundColor: "#f3f4f6" }} />

                {/* Sezione fornitore con avatar SVG generico */}
                <div>
                  <p style={{ fontSize: "0.75rem", fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>Fornitore</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    {/* Avatar circolare con icona utente SVG inline */}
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

                {/*
                  Bottone PRENOTA:
                  setModalKey(k => k + 1) incrementa la chiave del modal.
                  Questo forza React a rimontare ModalPrenotazione da zero,
                  resettando tutti i campi del form anche se il modal era già stato aperto.
                */}
                <button
                  onClick={() => { setModalKey(k => k + 1); setShowModal(true); }}
                  style={{
                    display: "block", width: "100%", textAlign: "center",
                    backgroundColor: "#2d6a2d", color: "white",
                    border: "none", borderRadius: "10px", padding: "0.875rem",
                    fontWeight: "700", fontSize: "1rem", cursor: "pointer",
                    transition: "background-color 0.2s",
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#1f4d1f"}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#2d6a2d"}
                >
                  📅 Prenota questo servizio
                </button>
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
