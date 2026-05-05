// ============================================================
// ProfiloFornitore.jsx — Pagina del profilo del fornitore di servizi
// Mostra i dati personali e professionali del fornitore e permette di modificarli.
// Include campi extra specifici (Partita IVA, abbonamento) e un pannello
// di collegamento alla pagina "Prenotazioni ricevute".
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import NavbarFornitore from "../components/NavbarFornitore"; // Barra di navigazione specifica per il fornitore
import Footer from "../components/Footer";                   // Piè di pagina comune a tutte le pagine
import ProfiloBase from "../components/ProfiloBase";         // Componente riutilizzabile per visualizzazione e modifica del profilo
import { updateProfilo, getFornitore } from "../api/authApi"; // Funzioni API: aggiornamento profilo e recupero dati fornitore

function ProfiloFornitore() {
  // Hook per la navigazione programmatica tra le pagine
  const navigate = useNavigate();

  // Stato che contiene i dati completi del fornitore ricevuti dal server
  const [utente, setUtente] = useState(null);

  // Stato booleano che indica se la modalità di modifica del profilo è attiva
  const [modificaAttiva, setModificaAttiva] = useState(false);

  // Stato del form con i campi modificabili dal fornitore
  const [form, setForm] = useState({
    indirizzo: "",        // Via/piazza di residenza o sede operativa
    cittaResidenza: "",   // Città di residenza o sede
    telefono: "",         // Numero di telefono di contatto
  });

  // Stato per il messaggio di successo dopo il salvataggio
  const [messaggio, setMessaggio] = useState("");

  // Stato per il messaggio di errore in caso di operazione fallita
  const [errore, setErrore] = useState("");

  // Stato che indica se i dati sono ancora in fase di caricamento dal server
  const [caricamento, setCaricamento] = useState(true);

  // ── Effetto al montaggio del componente ──
  // Viene eseguito una sola volta quando la pagina viene caricata.
  // Recupera i dati del profilo fornitore dal server e li inserisce negli stati locali.
  useEffect(() => {
    const caricaDati = async () => {
      try {
        // Chiamata API specifica per il fornitore (diversa da quella dell'anziano)
        const profilo = await getFornitore();
        setUtente(profilo); // Salva l'intero oggetto profilo nello stato

        // Pre-popola il form con i valori attuali del profilo
        // (oppure stringa vuota se il campo non è ancora compilato)
        setForm({
          indirizzo: profilo.indirizzo || "",
          cittaResidenza: profilo.cittaResidenza || "",
          telefono: profilo.telefono || "",
        });
      } catch (err) {
        // In caso di errore mostra un messaggio all'utente
        setErrore("Impossibile caricare i dati del profilo.");
        console.error(err);
      } finally {
        // Il caricamento è terminato (con o senza errore)
        setCaricamento(false);
      }
    };

    caricaDati(); // Avvia il caricamento dei dati
  }, []); // Array di dipendenze vuoto → eseguito solo al primo render

  // ── Funzione di salvataggio ──
  // Invia i dati modificati al server tramite API e aggiorna lo stato locale.
  const handleSalva = async () => {
    setMessaggio(""); // Resetta eventuali messaggi precedenti
    setErrore("");

    try {
      // Chiamata API per aggiornare il profilo con i dati del form
      await updateProfilo(form);

      // Aggiorna lo stato locale del fornitore con i nuovi valori
      // (senza dover ricaricare la pagina)
      setUtente((prev) => ({ ...prev, ...form }));

      setModificaAttiva(false); // Disattiva la modalità modifica
      setMessaggio("✅ Profilo aggiornato con successo!");
    } catch (err) {
      setErrore("❌ Errore durante il salvataggio. Riprova.");
      console.error(err);
    }
  };

  // ── Funzione di annullamento ──
  // Ripristina i valori originali del form e chiude la modalità modifica.
  const handleAnnulla = () => {
    setForm({
      indirizzo: utente.indirizzo || "",
      cittaResidenza: utente.cittaResidenza || "",
      telefono: utente.telefono || "",
    });
    setModificaAttiva(false);
    setMessaggio(""); // Pulisce i messaggi
    setErrore("");
  };

  /*
    ── Campi aggiuntivi specifici del fornitore ──
    Array di oggetti che definisce i campi extra da mostrare nel ProfiloBase
    (oltre ai campi standard come nome, indirizzo, telefono).
    Ogni oggetto ha:
      - label:  etichetta visibile all'utente
      - chiave: nome della proprietà corrispondente nell'oggetto "utente"
  */
  const campiExtra = [
    { label: "Partita IVA",        chiave: "partitaIvaFornitore" }, // Codice fiscale aziendale del fornitore
    { label: "Abbonamento attivo", chiave: "abbonamento" },         // Indica se il fornitore ha un piano attivo
  ];

  // ── Render del componente ──
  return (
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">
      {/* Barra di navigazione specifica per il fornitore, si passa il prop nomeUtente */}
      <NavbarFornitore nomeUtente={utente?.nome} />

      <main className="flex-1 flex flex-col items-center px-4 py-16 gap-6">

        {/*
          Componente ProfiloBase: gestisce la visualizzazione e la modifica
          dei dati comuni a tutti i tipi di utente (nome, indirizzo, telefono…).
          La prop "campiExtra" permette di aggiungere sezioni aggiuntive
          specifiche per il fornitore (es. Partita IVA, abbonamento).
        */}
        <ProfiloBase
          utente={utente}
          form={form}
          setForm={setForm}
          onSalva={handleSalva}
          onAnnulla={handleAnnulla}
          modificaAttiva={modificaAttiva}
          setModificaAttiva={setModificaAttiva}
          messaggio={messaggio}
          errore={errore}
          caricamento={caricamento}
          campiExtra={campiExtra} // Campi aggiuntivi esclusivi del profilo fornitore
        />

        {/*
          ── Pannello "Prenotazioni ricevute" ──
          Mostrato solo quando il caricamento è completato e l'utente è disponibile.
          Fornisce un accesso rapido alla lista delle prenotazioni ricevute dai clienti.
          Il fornitore può da lì accettare, rifiutare o proporre date alternative.
        */}
        {!caricamento && utente && (
          <div
            style={{
              width: "100%",
              maxWidth: "700px",
              backgroundColor: "white",
              borderRadius: "16px",
              border: "1px solid #c8dfc8",
              padding: "1.5rem 2rem",
              boxSizing: "border-box",
            }}
          >
            {/* Titolo del pannello */}
            <h2 style={{ fontSize: "1rem", fontWeight: "700", color: "#5a7a5a", margin: "0 0 1rem 0" }}>
              📋 Prenotazioni ricevute
            </h2>

            {/* Breve descrizione della funzionalità disponibile */}
            <p style={{ fontSize: "0.875rem", color: "#6b7280", margin: "0 0 1rem 0" }}>
              Visualizza le prenotazioni dei clienti, accettale, rifiutale o proponi una data alternativa.
            </p>

            {/*
              Pulsante di navigazione: al click porta il fornitore alla pagina
              "/prenotazioni-fornitore" tramite il router di React.
              Gli handler onMouseOver/onMouseOut simulano l'effetto hover
              (alternativa agli stili CSS :hover, non usabili negli stili inline).
            */}
            <button
              onClick={() => navigate("/prenotazioni-fornitore")}
              style={{
                padding: "0.75rem 2rem",
                backgroundColor: "#5a7a5a",
                color: "white",
                border: "none",
                borderRadius: "999px",
                fontWeight: "700",
                fontSize: "0.9rem",
                cursor: "pointer",
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#3a6b3a"}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#5a7a5a"}
            >
              Vai alle prenotazioni ricevute →
            </button>
          </div>
        )}

      </main>

      {/* Piè di pagina comune */}
      <Footer />
    </div>
  );
}

export default ProfiloFornitore;
