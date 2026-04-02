// ============================================================
// ProfiloFornitore.jsx — Pagina profilo del fornitore di servizi
// Usa il componente riutilizzabile ProfiloBase (src/components)
// Ha due campiExtra rispetto all'anziano:
//   - partitaIvaFornitore
//   - abbonamento
// API usate:
//   GET /api/Fornitore/DettaglioFornitore → carica i dati fornitore
//   PUT /api/Utente/UpdateProfilo         → salva le modifiche comuni
// ============================================================

import { useState, useEffect } from "react";  // useState per gli stati, useEffect per il caricamento
import Navbar from "../components/Navbar";     // barra di navigazione superiore
import Footer from "../components/Footer";     // footer inferiore
import ProfiloBase from "../components/ProfiloBase"; // componente riutilizzabile del profilo
import { updateProfilo } from "../api/authApi"; // funzione API per salvare le modifiche

// ─────────────────────────────────────────────────────────
// FUNZIONE LOCALE: getFornitore
// Carica il profilo del fornitore loggato
// Non è in authApi.js perché è specifica solo di questa pagina
// API: GET /api/Fornitore/DettaglioFornitore
// Restituisce tutti i campi inclusi partitaIvaFornitore e abbonamento
// ─────────────────────────────────────────────────────────
const getFornitore = async () => {
  const token = sessionStorage.getItem("token"); // recupera il token JWT dal sessionStorage
  const risposta = await fetch("https://localhost:7259/api/Fornitore/DettaglioFornitore", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": token ? `Bearer ${token}` : "", // aggiunge il token nell'header
    },
  });

  // Se il server risponde con errore, lanciamo un'eccezione
  if (!risposta.ok) throw new Error("Errore nel caricamento del profilo fornitore.");

  const dati = await risposta.json(); // convertiamo la risposta in oggetto JS
  return dati;                        // restituiamo i dati al chiamante
};

function ProfiloFornitore() {

  // ── utente: contiene tutti i dati ricevuti dall'API fornitore ──
  const [utente, setUtente] = useState(null);

  // ── modificaAttiva: true = mostra gli input, false = mostra i valori ──
  const [modificaAttiva, setModificaAttiva] = useState(false);

  // ── form: i tre campi che il fornitore può modificare ──
  const [form, setForm] = useState({
    indirizzo: "",      // indirizzo di residenza
    cittaResidenza: "", // città di residenza
    telefono: "",       // numero di telefono
  });

  // ── messaggio: testo di conferma mostrato dopo il salvataggio ──
  const [messaggio, setMessaggio] = useState("");

  // ── errore: testo di errore mostrato se qualcosa va storto ──
  const [errore, setErrore] = useState("");

  // ── caricamento: true mentre aspettiamo la risposta dell'API ──
  const [caricamento, setCaricamento] = useState(true);

  // ─────────────────────────────────────────────────────────
  // EFFETTO: carica i dati del fornitore al primo render
  // Viene eseguito una sola volta grazie all'array vuoto []
  // Chiama getFornitore() → GET /api/Fornitore/DettaglioFornitore
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    const caricaDati = async () => {
      try {
        const profilo = await getFornitore(); // chiama l'API fornitore
        setUtente(profilo);                   // salva i dati nello stato

        // Pre-compiliamo il form con i valori attuali del fornitore
        setForm({
          indirizzo:      profilo.indirizzo      || "",
          cittaResidenza: profilo.cittaResidenza || "",
          telefono:       profilo.telefono       || "",
        });
      } catch (err) {
        // Se l'API fallisce mostriamo un messaggio di errore
        setErrore("Impossibile caricare i dati del profilo.");
        console.error(err);
      } finally {
        // In ogni caso (successo o errore) spegniamo lo spinner
        setCaricamento(false);
      }
    };

    caricaDati(); // eseguiamo la funzione appena il componente monta
  }, []); // [] = esegui solo al primo render

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleSalva
  // Chiamata quando il fornitore preme il bottone "Salva"
  // Chiama updateProfilo() da authApi.js → PUT /api/Utente/UpdateProfilo
  // I campi extra (partitaIva, abbonamento) sono solo lettura — non si modificano
  // ─────────────────────────────────────────────────────────
  const handleSalva = async () => {
    setMessaggio(""); // pulisce messaggi precedenti
    setErrore("");    // pulisce errori precedenti

    try {
      await updateProfilo(form); // invia indirizzo, città, telefono al backend

      // Aggiorna i dati locali con i nuovi valori
      // ...prev mantiene i campi non modificabili (partitaIva, abbonamento, ecc.)
      setUtente((prev) => ({ ...prev, ...form }));

      setModificaAttiva(false);                           // chiude la modalità modifica
      setMessaggio("✅ Profilo aggiornato con successo!"); // mostra conferma
    } catch (err) {
      setErrore("❌ Errore durante il salvataggio. Riprova.");
      console.error(err);
    }
  };

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleAnnulla
  // Ripristina i valori originali nel form e chiude la modifica
  // ─────────────────────────────────────────────────────────
  const handleAnnulla = () => {
    // Ripristiniamo i valori originali del fornitore
    setForm({
      indirizzo:      utente.indirizzo      || "",
      cittaResidenza: utente.cittaResidenza || "",
      telefono:       utente.telefono       || "",
    });
    setModificaAttiva(false); // chiude la modalità modifica
    setMessaggio("");         // pulisce messaggi di successo
    setErrore("");            // pulisce messaggi di errore
  };

  // ─────────────────────────────────────────────────────────
  // campiExtra: i due campi aggiuntivi del fornitore
  // Vengono mostrati in sola lettura nella sezione "Dati personali"
  // ProfiloBase li riceve come array di { label, chiave }
  // chiave = nome del campo nell'oggetto utente restituito dall'API
  // ─────────────────────────────────────────────────────────
  const campiExtra = [
    { label: "Partita IVA",       chiave: "partitaIvaFornitore" }, // stringa
    { label: "Abbonamento attivo", chiave: "abbonamento" },         // boolean → String()
  ];

  return (
    // Contenitore principale — sfondo verde chiaro, layout a colonna
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">

      {/* Navbar — passiamo il nome per mostrarlo nel saluto */}
      <Navbar nomeUtente={utente?.nome} />

      {/* Main — centra il box del profilo orizzontalmente */}
      <main className="flex-1 flex justify-center px-4 py-16">

        {/*
          ProfiloBase — componente riutilizzabile
          Passiamo campiExtra con i 2 campi aggiuntivi del fornitore
          che verranno mostrati in sola lettura dopo i campi comuni
        */}
        <ProfiloBase
          utente={utente}                        // dati del fornitore
          form={form}                            // stato del form modificabile
          setForm={setForm}                      // aggiorna il form
          onSalva={handleSalva}                 // funzione chiamata al Salva
          onAnnulla={handleAnnulla}             // funzione chiamata all'Annulla
          modificaAttiva={modificaAttiva}       // true/false modalità modifica
          setModificaAttiva={setModificaAttiva} // attiva/disattiva modifica
          messaggio={messaggio}                 // messaggio di successo
          errore={errore}                       // messaggio di errore
          caricamento={caricamento}             // true mentre carica
          campiExtra={campiExtra}               // partitaIva + abbonamento
        />

      </main>

      {/* Footer */}
      <Footer />

    </div>
  );
}

export default ProfiloFornitore;
