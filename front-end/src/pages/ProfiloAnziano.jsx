// ============================================================
// ProfiloAnziano.jsx — Pagina del profilo dell'utente anziano
// Mostra i dati personali dell'anziano e permette di modificarli.
// Include un pannello di collegamento alla pagina "Le mie prenotazioni".
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";           // Barra di navigazione per l'utente anziano
import Footer from "../components/Footer";           // Piè di pagina comune a tutte le pagine
import ProfiloBase from "../components/ProfiloBase"; // Componente riutilizzabile che gestisce la visualizzazione e modifica del profilo
import { getUser, updateProfilo } from "../api/authApi"; // Funzioni API: recupero dati utente e aggiornamento profilo

function ProfiloAnziano() {
  // Hook per la navigazione programmatica tra le pagine
  const navigate = useNavigate();

  // Stato che contiene i dati completi dell'utente ricevuti dal server
  const [utente, setUtente] = useState(null);

  // Stato booleano che indica se la modalità di modifica del profilo è attiva
  const [modificaAttiva, setModificaAttiva] = useState(false);

  // Stato del form con i campi modificabili dall'utente
  const [form, setForm] = useState({
    indirizzo: "",        // Via/piazza di residenza
    cittaResidenza: "",   // Città di residenza
    telefono: "",         // Numero di telefono
  });

  // Stato per il messaggio di successo dopo il salvataggio
  const [messaggio, setMessaggio] = useState("");

  // Stato per il messaggio di errore in caso di operazione fallita
  const [errore, setErrore] = useState("");

  // Stato che indica se i dati sono ancora in fase di caricamento dal server
  const [caricamento, setCaricamento] = useState(true);

  // ── Effetto al montaggio del componente ──
  // Viene eseguito una sola volta quando la pagina viene caricata.
  // Recupera i dati del profilo dal server e li inserisce negli stati locali.
  useEffect(() => {
    const caricaDati = async () => {
      try {
        // Chiamata API per ottenere i dati dell'utente autenticato
        const profilo = await getUser();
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

      // Aggiorna lo stato locale dell'utente con i nuovi valori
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

  // ── Render del componente ──
  return (
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">
      {/* Barra di navigazione: riceve il nome dell'utente per personalizzarla */}
      <Navbar nomeUtente={utente?.nome} />

      <main className="flex-1 flex flex-col items-center px-4 py-16 gap-6">

        {/*
          Componente ProfiloBase: gestisce la visualizzazione e la modifica
          dei dati comuni a tutti i tipi di utente (nome, indirizzo, telefono…).
          Riceve tutto lo stato e le funzioni tramite props.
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
        />

        {/*
          ── Pannello "Le mie prenotazioni" ──
          Mostrato solo quando il caricamento è completato e l'utente è disponibile.
          Fornisce un accesso rapido alla lista delle prenotazioni effettuate.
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
              📋 Le mie prenotazioni
            </h2>

            {/* Breve descrizione della funzionalità */}
            <p style={{ fontSize: "0.875rem", color: "#6b7280", margin: "0 0 1rem 0" }}>
              Visualizza tutte le prenotazioni che hai effettuato, controlla lo stato e ordina per data.
            </p>

            {/*
              Pulsante di navigazione: al click porta l'utente alla pagina
              "/mie-prenotazioni" tramite il router di React.
              Gli handler onMouseOver/onMouseOut simulano l'effetto hover
              (alternativa agli stili CSS :hover, non usabili negli stili inline).
            */}
            <button
              onClick={() => navigate("/mie-prenotazioni")}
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
              Vai alle mie prenotazioni →
            </button>
          </div>
        )}

      </main>

      {/* Piè di pagina comune */}
      <Footer />
    </div>
  );
}

export default ProfiloAnziano;
