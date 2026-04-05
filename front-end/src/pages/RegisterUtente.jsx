// ============================================================
// RegisterUtente.jsx — Pagina 4: Registrazione Utente Anziano
// Form con 10 campi che vengono mandati all'API:
// POST /api/auth/register
// Dopo la registrazione andiamo al login
// ============================================================

import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Importiamo la funzione di registrazione utente da authApi.js
// Questa funzione effettua la chiamata POST al backend
import { registerUtente } from "../api/authApi";

function RegisterUtente() {
  // Hook per la navigazione programmatica tra le pagine
  const navigate = useNavigate();

  // ── STATO: formData ──
  // Oggetto con tutti i 10 campi del form.
  // Ogni chiave corrisponde al campo "name" dell'input nel JSX
  // e al nome della proprietà attesa dal backend.
  // Inizializziamo tutto con stringhe vuote (form pulito al primo render).
  const [formData, setFormData] = useState({
    codiceFiscale: "",    // Codice Fiscale (16 caratteri alfanumerici)
    nome: "",             // Nome
    cognome: "",          // Cognome
    dataNascita: "",      // Data di nascita (formato YYYY-MM-DD, gestito da input type="date")
    genere: "",           // Genere: "M" o "F" (gestito da select)
    indirizzo: "",        // Indirizzo di residenza
    cittaResidenza: "",   // Città di residenza
    telefono: "",         // Numero di telefono
    email: "",            // Email
    password: "",         // Password
  });

  // Messaggio di errore da mostrare all'utente (stringa vuota = nessun errore visibile)
  const [errore, setErrore] = useState("");

  // true quando la registrazione è andata a buon fine → mostra il messaggio di successo
  const [successo, setSuccesso] = useState(false);

  // true mentre aspettiamo la risposta dal backend → disabilita il bottone per evitare doppi invii
  const [caricamento, setCaricamento] = useState(false);

  // true = password mostrata in chiaro | false = password nascosta con asterischi
  const [mostraPassword, setMostraPassword] = useState(false);

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleChange
  // Chiamata ad ogni modifica di un campo del form (evento onChange).
  // Aggiorna nel formData solo il campo che è stato toccato,
  // mantenendo invariati tutti gli altri grazie allo spread operator (...formData).
  // ─────────────────────────────────────────────────────────
  const handleChange = (e) => {
    setFormData({
      ...formData,                        // copia tutti i campi esistenti nello stato
      [e.target.name]: e.target.value,    // sovrascrive solo il campo modificato
                                          // [e.target.name] = chiave dinamica (es. "nome", "email"…)
    });
  };

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: pulisciForm
  // Resetta tutti i campi del form a stringa vuota.
  // Viene chiamata sia dopo una registrazione riuscita
  // che in caso di errore, per sicurezza.
  // ─────────────────────────────────────────────────────────
  const pulisciForm = () => {
    setFormData({
      codiceFiscale: "",
      nome: "",
      cognome: "",
      dataNascita: "",
      genere: "",
      indirizzo: "",
      cittaResidenza: "",
      telefono: "",
      email: "",
      password: "",
    });
  };

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleSubmit
  // Chiamata quando l'utente clicca il bottone "REGISTRATI".
  // Esegue la validazione lato client, chiama l'API e gestisce
  // sia il caso di successo che quello di errore.
  // ─────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    // Puliamo eventuali errori mostrati da una precedente chiamata
    setErrore("");

    // ── Validazione: tutti i campi devono essere compilati ──
    // Object.values(formData) → array con i valori di tutti i campi
    // .some(v => !v.trim()) → true se almeno un valore è vuoto o solo spazi
    const campiVuoti = Object.values(formData).some((v) => !v.trim());
    if (campiVuoti) {
      setErrore("Compila tutti i campi obbligatori.");
      return; // interrompiamo l'esecuzione senza chiamare il backend
    }

    // Attiviamo il caricamento: il bottone sarà disabilitato fino alla risposta
    setCaricamento(true);

    try {
      // Chiamata API: invia i dati del form al backend
      // registerUtente è la funzione definita in authApi.js che fa la fetch POST
      await registerUtente(formData);

      // Se arriviamo qui la registrazione è andata a buon fine
      setSuccesso(true);   // mostra il messaggio di conferma
      pulisciForm();       // svuota il form

      // setTimeout: aspetta 2000ms (2 secondi) poi naviga al login
      // Serve per dare il tempo all'utente di leggere il messaggio di successo
      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (err) {
      // Il backend ha risposto con un errore → lo mostriamo all'utente
      setErrore(err.message || "Errore durante la registrazione.");
      pulisciForm(); // svuotiamo il form anche in caso di errore
    } finally {
      // Il blocco finally viene SEMPRE eseguito, che ci sia stato errore o meno
      setCaricamento(false); // disattiviamo il caricamento in ogni caso
    }
  };

  // ─────────────────────────────────────────────────────────
  // RENDER
  // Struttura della pagina:
  //   1. Logo
  //   2. Titolo
  //   3. Griglia con i 10 campi (3 colonne su desktop)
  //   4. Messaggi di errore / successo
  //   5. Bottone REGISTRATI + link torna indietro
  // ─────────────────────────────────────────────────────────
  return (
    // Contenitore principale: sfondo verde chiaro, centrato, con scroll verticale
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col items-center py-10 px-6">

      {/* ── LOGO ── */}
      <img
        src="/logo.png"
        alt="Senior Care Logo"
        className="w-32 h-auto mb-8"
      />

      {/* ── TITOLO ── */}
      <h1 className="text-3xl font-bold text-gray-800 mb-8">
        Registrazione Utente
      </h1>

      {/*
        ── GRIGLIA DEI CAMPI ──
        Layout responsive:
          - 1 colonna su mobile (grid-cols-1)
          - 3 colonne su schermi medi/grandi (md:grid-cols-3)
        gap-4 = spazio tra le celle della griglia
        max-w-4xl = larghezza massima del form
      */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl">

        {/*
          ── Campo Nome ──
          name="nome" deve corrispondere esattamente alla chiave in formData.
          value={formData.nome} = "controlled component": React controlla il valore.
          onChange={handleChange} = aggiorna lo stato ad ogni tasto premuto.
        */}
        <input
          type="text"
          name="nome"
          placeholder="Nome"
          value={formData.nome}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

        {/*
          ── Campo Genere ──
          Usiamo <select> invece di <input> per limitare le opzioni a M/F.
          La classe cambia dinamicamente:
            - text-gray-400 se nessuna opzione è selezionata (aspetto placeholder)
            - text-gray-800 dopo la selezione
          L'opzione vuota ha "disabled" per impedire di riselezionare il placeholder.
        */}
        <select
          name="genere"
          value={formData.genere}
          onChange={handleChange}
          className={`text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors ${
            formData.genere === "" ? "text-gray-400" : "text-gray-800"
          }`}
        >
          <option value="" disabled>Genere (F, M)</option>
          <option value="F">Femmina</option>
          <option value="M">Maschio</option>
        </select>

        {/*
          ── Campo Telefono ──
          type="tel" attiva la tastiera numerica su dispositivi mobili.
        */}
        <input
          type="tel"
          name="telefono"
          placeholder="Telefono"
          value={formData.telefono}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

        {/* ── Campo Cognome ── */}
        <input
          type="text"
          name="cognome"
          placeholder="Cognome"
          value={formData.cognome}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

        {/* ── Campo Indirizzo ── */}
        <input
          type="text"
          name="indirizzo"
          placeholder="Indirizzo"
          value={formData.indirizzo}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

        {/* ── Campo Email ── */}
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

        {/*
          ── Campo Codice Fiscale ──
          La classe "uppercase" mostra automaticamente i caratteri in maiuscolo
          (effetto visivo CSS, il valore salvato nello stato è quello digitato).
        */}
        <input
          type="text"
          name="codiceFiscale"
          placeholder="Codice Fiscale"
          value={formData.codiceFiscale}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors uppercase"
        />

        {/* ── Campo Città di Residenza ── */}
        <input
          type="text"
          name="cittaResidenza"
          placeholder="Città di Residenza"
          value={formData.cittaResidenza}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

        {/*
          ── Campo Password con toggle visibilità ──
          Il div padre ha "relative" per permettere il posizionamento assoluto
          del bottone occhio all'interno dell'input.
          type cambia dinamicamente tra "text" (password visibile) e "password" (nascosta).
          pr-14 = padding destra extra per non far sovrapporre il testo al bottone.
        */}
        <div className="relative">
          <input
            type={mostraPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full text-lg p-4 pr-14 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
          />
          {/*
            Bottone per alternare visibilità password.
            type="button" evita il submit accidentale del form.
            absolute + top-1/2 + -translate-y-1/2 = centra verticalmente il bottone.
          */}
          <button
            type="button"
            onClick={() => setMostraPassword(!mostraPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
          >
            {mostraPassword ? "🙈" : "👁️"}
          </button>
        </div>

        {/*
          ── Campo Data di Nascita ──
          type="date" mostra il selettore data nativo del browser.
          Il valore restituito è sempre nel formato YYYY-MM-DD.
        */}
        <input
          type="date"
          name="dataNascita"
          placeholder="Data di Nascita"
          value={formData.dataNascita}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

      </div>

      {/*
        ── MESSAGGI DI ERRORE E SUCCESSO ──
        Rendering condizionale con &&:
          {errore && <p>…</p>} → il paragrafo appare solo se errore è una stringa non vuota
          {successo && <p>…</p>} → appare solo se successo è true
      */}
      <div className="mt-6 w-full max-w-4xl">

        {errore && (
          <p className="text-red-600 text-base text-center font-medium mb-4">
            ⚠️ {errore}
          </p>
        )}

        {successo && (
          <p className="text-green-700 text-base text-center font-medium mb-4">
            ✅ Registrazione completata! Vai al login...
          </p>
        )}

      </div>

      {/* ── BOTTONI ── */}
      <div className="mt-4 w-full max-w-sm">

        {/*
          Bottone principale "REGISTRATI".
          disabled={caricamento} → non cliccabile mentre l'API sta rispondendo.
          Il testo cambia dinamicamente per informare l'utente dello stato.
        */}
        <button
          onClick={handleSubmit}
          disabled={caricamento}
          className="w-full py-4 text-xl font-bold rounded-xl bg-[#3bb8f0] text-white hover:bg-[#2da8e0] transition-colors shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {caricamento ? "Registrazione in corso..." : "REGISTRATI"}
        </button>

        {/* Link testuale per tornare alla pagina di scelta ruolo ("/chi-sei") */}
        <button
          onClick={() => navigate("/chi-sei")}
          className="w-full mt-4 text-gray-600 text-base underline text-center hover:text-gray-800"
        >
          ← Torna indietro
        </button>

      </div>

    </div>
  );
}

export default RegisterUtente;
