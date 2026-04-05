// ============================================================
// RegisterFornitore.jsx — Pagina 5: Registrazione Fornitore
// Come RegisterUtente ma con 2 campi in più:
//   - partitaIvaFornitore: stringa con il numero di Partita IVA
//   - abbonamento: boolean (true/false) → gestito con checkbox
// API: POST /api/auth/register-fornitore
// ============================================================

import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Importiamo la funzione specifica per registrare il fornitore
// (diversa da registerUtente: endpoint e dati inviati sono diversi)
import { registerFornitore } from "../api/authApi";

function RegisterFornitore() {
  // Hook per la navigazione programmatica tra le pagine
  const navigate = useNavigate();

  // ── STATO: formData ──
  // 10 campi base (identici a RegisterUtente) + 2 campi extra del fornitore = 12 campi totali.
  // abbonamento è l'unico campo booleano: tutti gli altri sono stringhe.
  const [formData, setFormData] = useState({
    codiceFiscale: "",        // Codice Fiscale (16 caratteri)
    nome: "",                 // Nome
    cognome: "",              // Cognome
    dataNascita: "",          // Data di nascita (YYYY-MM-DD)
    genere: "",               // Genere: "M" o "F"
    indirizzo: "",            // Indirizzo
    cittaResidenza: "",       // Città di residenza
    telefono: "",             // Telefono
    email: "",                // Email
    password: "",             // Password
    partitaIvaFornitore: "",  // Partita IVA — campo esclusivo del fornitore
    abbonamento: false,       // Abbonamento — booleano; inizia a false.
                              // Verrà aggiornato automaticamente quando
                              // il fornitore inserisce il suo primo servizio.
  });

  // Messaggio di errore da mostrare all'utente (vuoto = nessun errore)
  const [errore, setErrore] = useState("");

  // true dopo una registrazione riuscita → mostra il messaggio di conferma
  const [successo, setSuccesso] = useState(false);

  // true mentre aspettiamo la risposta dal backend → blocca il bottone
  const [caricamento, setCaricamento] = useState(false);

  // true = password visibile in chiaro | false = nascosta con asterischi
  const [mostraPassword, setMostraPassword] = useState(false);

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleChange
  // Gestisce la modifica di TUTTI i campi del form in un'unica funzione.
  // La differenza rispetto a RegisterUtente è la gestione del checkbox:
  //   - Input normali → leggiamo e.target.value (stringa)
  //   - Checkbox      → leggiamo e.target.checked (true/false)
  // ─────────────────────────────────────────────────────────
  const handleChange = (e) => {
    // Determina il valore da salvare in base al tipo di input
    const valore = e.target.type === "checkbox"
      ? e.target.checked    // checkbox → boolean (true se spuntato, false altrimenti)
      : e.target.value;     // tutti gli altri input → stringa con il testo digitato

    setFormData({
      ...formData,           // copia tutti i campi esistenti
      [e.target.name]: valore, // sovrascrive solo il campo modificato
    });
  };

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: pulisciForm
  // Resetta tutti i 12 campi ai valori iniziali.
  // abbonamento torna a false (boolean), gli altri a stringa vuota.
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
      partitaIvaFornitore: "",
      abbonamento: false,
    });
  };

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleSubmit
  // Chiamata al click del bottone "REGISTRATI".
  // Valida i campi, chiama l'API e gestisce successo ed errore.
  // ─────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setErrore(""); // Puliamo eventuali errori precedenti

    // ── Validazione: solo i campi di TESTO devono essere compilati ──
    // Escludiamo "abbonamento" dalla validazione perché è un booleano:
    // un checkbox non spuntato (false) è comunque un valore valido.
    // Destrutturiamo formData per separare abbonamento dagli altri campi.
    const { abbonamento, ...campiTesto } = formData;
    const campiVuoti = Object.values(campiTesto).some((v) => !v.trim());
    if (campiVuoti) {
      setErrore("Compila tutti i campi obbligatori.");
      return; // interrompiamo senza chiamare il backend
    }

    setCaricamento(true); // Disabilita il bottone durante la chiamata API

    try {
      // Chiamata API: invia tutti i 12 campi al backend
      // La funzione registerFornitore è in authApi.js e fa la fetch POST
      // all'endpoint /api/auth/register-fornitore
      await registerFornitore(formData);

      setSuccesso(true); // mostra il messaggio di conferma
      pulisciForm();     // svuota il form

      // Aspetta 2 secondi poi naviga alla pagina di login
      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (err) {
      // Mostriamo l'errore restituito dal backend
      setErrore(err.message || "Errore durante la registrazione.");
      pulisciForm(); // svuotiamo il form anche in caso di errore
    } finally {
      // Il blocco finally si esegue sempre (successo o errore)
      setCaricamento(false); // riabilita il bottone in ogni caso
    }
  };

  // ─────────────────────────────────────────────────────────
  // RENDER
  // Struttura della pagina:
  //   1. Logo
  //   2. Titolo
  //   3. Griglia con i 12 campi (3 colonne su desktop)
  //      → i campi extra rispetto a RegisterUtente sono:
  //         abbonamento (checkbox) e partitaIvaFornitore (input testo)
  //   4. Messaggi di errore / successo
  //   5. Bottone REGISTRATI + link torna indietro
  // ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col items-center py-10 px-6">

      {/* ── LOGO ── */}
      <img
        src="/logo.png"
        alt="Senior Care Logo"
        className="w-32 h-auto mb-8"
      />

      {/* ── TITOLO ── */}
      <h1 className="text-3xl font-bold text-gray-800 mb-8">
        Registrazione Fornitore
      </h1>

      {/*
        ── GRIGLIA CAMPI ──
        1 colonna su mobile, 3 colonne su desktop (md:grid-cols-3).
        I campi seguono lo stesso ordine di posizione del mockup.
      */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl">

        {/* ── Campo Nome ── */}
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
          <select> con opzione placeholder disabilitata.
          La classe cambia colore per simulare un placeholder (grigio chiaro)
          finché non viene effettuata una scelta.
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

        {/* ── Campo Telefono ── type="tel" attiva tastiera numerica su mobile */}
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

        {/* ── Campo Codice Fiscale ── uppercase = visualizzazione in maiuscolo */}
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
          Il div ha "relative" per il posizionamento assoluto del bottone occhio.
          pr-14 = padding destra per non sovrapporre il testo al bottone.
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
          {/* type="button" previene il submit del form al click */}
          <button
            type="button"
            onClick={() => setMostraPassword(!mostraPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
          >
            {mostraPassword ? "🙈" : "👁️"}
          </button>
        </div>

        {/* ── Campo Data di Nascita ── type="date" mostra il selettore nativo */}
        <input
          type="date"
          name="dataNascita"
          value={formData.dataNascita}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

        {/*
          ── Campo Abbonamento (ESCLUSIVO DEL FORNITORE) ──
          Campo booleano gestito con un <input type="checkbox">.
          Il div contenitore imita lo stile degli altri input per coerenza grafica.

          Differenze rispetto agli altri campi:
            - checked={formData.abbonamento} invece di value= (per i checkbox si usa checked)
            - handleChange legge e.target.checked (boolean) invece di e.target.value (stringa)
            - w-6 h-6 = checkbox più grande del normale per facilitare il click

          htmlFor="abbonamento" sulla label è collegato a id="abbonamento" sull'input:
            → cliccando sulla label si spunta/dsspunta automaticamente il checkbox
        */}
        <div className="flex items-center gap-3 p-4 border-2 border-gray-800 rounded-lg bg-white">
          <input
            type="checkbox"
            name="abbonamento"
            id="abbonamento"
            checked={formData.abbonamento}
            onChange={handleChange}
            className="w-6 h-6 accent-[#3bb8f0] cursor-pointer"
          />
          <label htmlFor="abbonamento" className="text-lg text-gray-700 cursor-pointer">
            Abbonamento attivo
          </label>
        </div>

        {/*
          ── Campo Partita IVA (ESCLUSIVO DEL FORNITORE) ──
          Campo testuale standard, inviato al backend come stringa.
        */}
        <input
          type="text"
          name="partitaIvaFornitore"
          placeholder="Partita IVA"
          value={formData.partitaIvaFornitore}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

      </div>

      {/*
        ── MESSAGGI ERRORE / SUCCESSO ──
        Rendering condizionale: il paragrafo appare solo se la variabile
        contiene un valore "truthy" (stringa non vuota o true).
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
          disabled durante il caricamento per evitare doppi invii.
          Il testo cambia dinamicamente per informare lo stato dell'operazione.
        */}
        <button
          onClick={handleSubmit}
          disabled={caricamento}
          className="w-full py-4 text-xl font-bold rounded-xl bg-[#3bb8f0] text-white hover:bg-[#2da8e0] transition-colors shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {caricamento ? "Registrazione in corso..." : "REGISTRATI"}
        </button>

        {/* Link testuale per tornare alla pagina di scelta ruolo */}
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

export default RegisterFornitore;
