// ============================================================
// RegisterUtente.jsx — Pagina 4: Registrazione Utente Anziano
// Form con 10 campi che vengono mandati all'API:
// POST /api/auth/register
// Dopo la registrazione andiamo al login
// ============================================================

import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Importiamo la funzione di registrazione utente da authApi.js
import { registerUtente } from "../api/authApi";

function RegisterUtente() {
  const navigate = useNavigate();

  // ── STATO: formData ──
  // Oggetto con tutti i 10 campi del form
  // Inizializziamo tutto con stringhe vuote (form pulito)
  const [formData, setFormData] = useState({
    codiceFiscale: "",    // Codice Fiscale
    nome: "",             // Nome
    cognome: "",          // Cognome
    dataNascita: "",      // Data di nascita (formato YYYY-MM-DD)
    genere: "",           // Genere (M o F)
    indirizzo: "",        // Indirizzo di residenza
    cittaResidenza: "",   // Città di residenza
    telefono: "",         // Numero di telefono
    email: "",            // Email
    password: "",         // Password
  });

  // errore = messaggio di errore da mostrare (vuoto = nessun errore)
  const [errore, setErrore] = useState("");

  // successo = true quando la registrazione va a buon fine
  const [successo, setSuccesso] = useState(false);

  // caricamento = true mentre aspettiamo la risposta dal backend
  const [caricamento, setCaricamento] = useState(false);

  // mostraPassword = controlla se la password è visibile
  const [mostraPassword, setMostraPassword] = useState(false);

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleChange
  // Aggiorna il campo del form che l'utente ha modificato
  // Funziona per TUTTI i campi grazie a [e.target.name]
  // ─────────────────────────────────────────────────────────
  const handleChange = (e) => {
    setFormData({
      ...formData,                        // copia tutti i campi esistenti
      [e.target.name]: e.target.value,    // aggiorna solo quello modificato
    });
  };

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: pulisciForm
  // Resetta tutti i campi del form a stringa vuota
  // Chiamata dopo la registrazione o in caso di errore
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
  // Chiamata quando l'utente clicca REGISTRATI
  // Valida i campi, chiama l'API e gestisce la risposta
  // ─────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    // Puliamo errori precedenti
    setErrore("");

    // ── Validazione: controlliamo che tutti i campi siano compilati ──
    // Object.values(formData) = array con i valori di tutti i campi
    // .some(v => !v) = true se almeno uno è vuoto
    const campiVuoti = Object.values(formData).some((v) => !v.trim());
    if (campiVuoti) {
      setErrore("Compila tutti i campi obbligatori.");
      return; // usciamo senza chiamare l'API
    }

    // Attiviamo il caricamento
    setCaricamento(true);

    try {
      // Chiamiamo l'API di registrazione con i dati del form
      // registerUtente è la funzione in authApi.js
      await registerUtente(formData);

      // Se arriviamo qui la registrazione è andata a buon fine
      setSuccesso(true);

      // Puliamo il form per sicurezza
      pulisciForm();

      // Aspettiamo 2 secondi poi mandiamo al login
      // setTimeout = aspetta N millisecondi poi esegue la funzione
      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (err) {
      // Mostriamo l'errore del backend all'utente
      setErrore(err.message || "Errore durante la registrazione.");
      // Puliamo il form anche in caso di errore
      pulisciForm();
    } finally {
      // Disattiviamo sempre il caricamento
      setCaricamento(false);
    }
  };

  // ─────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────
  return (
    // Contenitore principale con sfondo beige e scroll verticale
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

      {/* ── GRIGLIA DEI CAMPI ── */}
      {/* grid-cols-1 su mobile, grid-cols-3 su schermi medi/grandi */}
      {/* Come nel mockup Canva: 3 colonne */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl">

        {/* ── Campo Nome ── */}
        <input
          type="text"
          name="nome"                    // deve corrispondere alla chiave in formData
          placeholder="Nome"
          value={formData.nome}          // valore controllato da React
          onChange={handleChange}        // aggiorna lo stato ad ogni tasto
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

        {/* ── Campo Genere ── */}
        {/* Usiamo select invece di input per limitare le scelte a M/F */}
        <select
          name="genere"
          value={formData.genere}
          onChange={handleChange}
          // text-gray-400 quando è vuoto (placeholder), text-gray-800 quando selezionato
          className={`text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors ${
            formData.genere === "" ? "text-gray-400" : "text-gray-800"
          }`}
        >
          {/* Opzione placeholder non selezionabile */}
          <option value="" disabled>Genere (F, M)</option>
          <option value="F">Femmina</option>
          <option value="M">Maschio</option>
        </select>

        {/* ── Campo Telefono ── */}
        <input
          type="tel"                     // type="tel" attiva tastiera numerica su mobile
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

        {/* ── Campo Codice Fiscale ── */}
        <input
          type="text"
          name="codiceFiscale"
          placeholder="Codice Fiscale"
          value={formData.codiceFiscale}
          onChange={handleChange}
          // uppercase = mostra il CF in maiuscolo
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

        {/* ── Campo Password con toggle visibilità ── */}
        {/* relative = necessario per il bottone occhio posizionato in assoluto */}
        <div className="relative">
          <input
            type={mostraPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full text-lg p-4 pr-14 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
          />
          {/* Bottone occhio per mostrare/nascondere la password */}
          <button
            type="button"
            onClick={() => setMostraPassword(!mostraPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
          >
            {mostraPassword ? "🙈" : "👁️"}
          </button>
        </div>

        {/* ── Campo Data di Nascita ── */}
        {/* type="date" mostra un selettore data nativo del browser */}
        <input
          type="date"
          name="dataNascita"
          placeholder="Data di Nascita"
          value={formData.dataNascita}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

      </div>

      {/* ── MESSAGGI DI ERRORE E SUCCESSO ── */}
      <div className="mt-6 w-full max-w-4xl">

        {/* Messaggio di errore — visibile solo se errore non è vuoto */}
        {errore && (
          <p className="text-red-600 text-base text-center font-medium mb-4">
            ⚠️ {errore}
          </p>
        )}

        {/* Messaggio di successo — visibile solo dopo registrazione OK */}
        {successo && (
          <p className="text-green-700 text-base text-center font-medium mb-4">
            ✅ Registrazione completata! Vai al login...
          </p>
        )}

      </div>

      {/* ── BOTTONE REGISTRATI ── */}
      <div className="mt-4 w-full max-w-sm">
        <button
          onClick={handleSubmit}
          disabled={caricamento}          // disabilitato durante il caricamento
          className="w-full py-4 text-xl font-bold rounded-xl bg-[#3bb8f0] text-white hover:bg-[#2da8e0] transition-colors shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {caricamento ? "Registrazione in corso..." : "REGISTRATI"}
        </button>

        {/* Link per tornare indietro */}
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
