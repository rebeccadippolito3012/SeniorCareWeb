// ============================================================
// ProfiloFornitore.jsx — Pagina profilo del fornitore di servizi
// Usa il componente ProfiloBase (src/components)
// Ha due campiExtra rispetto all'anziano:
//   - partitaIvaFornitore
//   - abbonamento
// API usate:
//   GET /api/Fornitore/DettaglioFornitore → carica i dati fornitore
//   PUT /api/Utente/UpdateProfilo         → salva le modifiche comuni
// ============================================================

import { useState, useEffect } from "react";               // useState per stati, useEffect per caricamento
import NavbarFornitore from "../components/NavbarFornitore"; // navbar senza ricerca, specifica fornitore
import Footer from "../components/Footer";                  // footer condiviso
import ProfiloBase from "../components/ProfiloBase";        // componente riutilizzabile del profilo
import { updateProfilo, getFornitore } from "../api/authApi"; // API centralizzate

function ProfiloFornitore() {

  // utente: contiene tutti i dati ricevuti dall'API fornitore (tutti i campi)
  const [utente, setUtente] = useState(null);

  // modificaAttiva: true = mostra gli input modificabili, false = mostra i valori in sola lettura
  const [modificaAttiva, setModificaAttiva] = useState(false);

  // form: i tre campi che il fornitore può modificare tramite PUT /api/Utente/UpdateProfilo
  const [form, setForm] = useState({
    indirizzo: "",      // indirizzo di residenza del fornitore
    cittaResidenza: "", // città di residenza del fornitore
    telefono: "",       // numero di telefono del fornitore
  });

  // messaggio: testo di conferma mostrato dopo il salvataggio riuscito
  const [messaggio, setMessaggio] = useState("");

  // errore: testo di errore mostrato se il caricamento o il salvataggio falliscono
  const [errore, setErrore] = useState("");

  // caricamento: true mentre aspettiamo la risposta dall'API — mostra lo spinner
  const [caricamento, setCaricamento] = useState(true);

  // ─────────────────────────────────────────────────────────
  // EFFETTO: carica i dati del fornitore al primo render
  // [] vuoto = si esegue una sola volta al montaggio del componente
  // Chiama getFornitore() → GET /api/Fornitore/DettaglioFornitore
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    const caricaDati = async () => {
      try {
        const profilo = await getFornitore(); // chiama l'API e attende la risposta
        setUtente(profilo);                   // salva tutti i dati nello stato utente

        // pre-compila il form con i valori attuali del fornitore
        // così l'utente vede i dati già inseriti quando attiva la modifica
        setForm({
          indirizzo:      profilo.indirizzo      || "", // usa "" se il campo è null/undefined
          cittaResidenza: profilo.cittaResidenza || "",
          telefono:       profilo.telefono       || "",
        });
      } catch (err) {
        setErrore("Impossibile caricare i dati del profilo."); // mostra errore all'utente
        console.error(err);                                     // stampa dettagli in console
      } finally {
        setCaricamento(false); // in ogni caso spegne lo spinner (successo o errore)
      }
    };
    caricaDati(); // esegui il caricamento
  }, []); // [] = esegui solo al primo render

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleSalva
  // Chiamata quando il fornitore preme "Salva"
  // Chiama updateProfilo() → PUT /api/Utente/UpdateProfilo
  // I campi partitaIva e abbonamento sono solo lettura — non vengono inviati
  // ─────────────────────────────────────────────────────────
  const handleSalva = async () => {
    setMessaggio(""); // pulisce eventuali messaggi di successo precedenti
    setErrore("");    // pulisce eventuali messaggi di errore precedenti

    try {
      await updateProfilo(form); // invia { indirizzo, cittaResidenza, telefono } al backend

      // aggiorna i dati locali con i nuovi valori
      // ...prev mantiene i campi non modificabili (partitaIva, abbonamento, ecc.)
      setUtente((prev) => ({ ...prev, ...form }));

      setModificaAttiva(false);                            // chiude la modalità modifica
      setMessaggio("✅ Profilo aggiornato con successo!"); // mostra conferma verde
    } catch (err) {
      setErrore("❌ Errore durante il salvataggio. Riprova."); // mostra errore rosso
      console.error(err);
    }
  };

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleAnnulla
  // Ripristina i valori originali nel form e chiude la modifica
  // Usata quando il fornitore preme "Annulla" senza salvare
  // ─────────────────────────────────────────────────────────
  const handleAnnulla = () => {
    // ripristina i valori dell'oggetto utente (quelli originali prima della modifica)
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
  // campiExtra: i due campi aggiuntivi del fornitore rispetto all'anziano
  // Vengono mostrati in sola lettura nella sezione "Dati personali" di ProfiloBase
  // label = etichetta mostrata all'utente
  // chiave = nome del campo nell'oggetto utente restituito dall'API
  // ─────────────────────────────────────────────────────────
  const campiExtra = [
    { label: "Partita IVA",        chiave: "partitaIvaFornitore" }, // stringa — es. "12345678901"
    { label: "Abbonamento attivo", chiave: "abbonamento" },          // boolean → String() → "true"/"false"
  ];

  return (
    // min-h-screen = almeno alta quanto lo schermo | bg-[#f0f4e8] = sfondo verde pallido
    // flex flex-col = dispone navbar, main e footer in colonna
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">

      {/* NavbarFornitore: senza barra di ricerca, profilo → /profilo-fornitore */}
      {/* passiamo il nome per il saluto "ciao [nome]!" */}
      <NavbarFornitore nomeUtente={utente?.nome} />

      {/* main: flex-1 = occupa tutto lo spazio tra navbar e footer */}
      {/* flex justify-center = centra il box del profilo orizzontalmente */}
      {/* py-16 = padding verticale generoso | px-4 = padding orizzontale su mobile */}
      <main className="flex-1 flex justify-center px-4 py-16">

        {/*
          ProfiloBase: componente riutilizzabile condiviso con ProfiloAnziano
          Differenza: campiExtra aggiunge partitaIva e abbonamento in sola lettura
          Tutti gli altri campi (comuni) si gestiscono uguale all'anziano
        */}
        <ProfiloBase
          utente={utente}                        // tutti i dati del fornitore dall'API
          form={form}                            // stato dei campi modificabili
          setForm={setForm}                      // aggiorna il form ad ogni modifica
          onSalva={handleSalva}                  // chiamata al click su "Salva"
          onAnnulla={handleAnnulla}              // chiamata al click su "Annulla"
          modificaAttiva={modificaAttiva}        // true = mostra input, false = mostra valori
          setModificaAttiva={setModificaAttiva}  // attiva/disattiva la modalità modifica
          messaggio={messaggio}                  // messaggio di successo dopo il salvataggio
          errore={errore}                        // messaggio di errore
          caricamento={caricamento}              // true mentre carica → mostra spinner
          campiExtra={campiExtra}                // partitaIva + abbonamento in sola lettura
        />

      </main>

      {/* Footer condiviso con le altre pagine */}
      <Footer />

    </div>
  );
}

export default ProfiloFornitore; // esporta il componente per il router (App.jsx)
