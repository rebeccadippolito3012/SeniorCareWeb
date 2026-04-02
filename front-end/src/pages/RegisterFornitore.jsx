// ============================================================
// RegisterFornitore.jsx — Pagina 5: Registrazione Fornitore
// Come RegisterUtente ma con 2 campi in più:
// - partitaIvaFornitore
// - abbonamento (boolean: true/false)
// API: POST /api/auth/register-fornitore
// ============================================================

import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Importiamo la funzione specifica per registrare il fornitore
import { registerFornitore } from "../api/authApi";

function RegisterFornitore() {
  const navigate = useNavigate();

  // ── STATO: formData ──
  // 10 campi base + 2 campi extra del fornitore = 12 campi totali
  const [formData, setFormData] = useState({
    codiceFiscale: "",        // Codice Fiscale
    nome: "",                 // Nome
    cognome: "",              // Cognome
    dataNascita: "",          // Data di nascita
    genere: "",               // Genere (M o F)
    indirizzo: "",            // Indirizzo
    cittaResidenza: "",       // Città di residenza
    telefono: "",             // Telefono
    email: "",                // Email
    password: "",             // Password
    partitaIvaFornitore: "",  // Partita IVA — solo per il fornitore
    abbonamento: false,       // Abbonamento — booleano (true/false)
                              // verrà aggiornato quando il fornitore inserisce un servizio
  });

  const [errore, setErrore] = useState("");
  const [successo, setSuccesso] = useState(false);
  const [caricamento, setCaricamento] = useState(false);
  const [mostraPassword, setMostraPassword] = useState(false);

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleChange
  // Gestisce sia i campi di testo normali che il checkbox
  // Per il checkbox leggiamo e.target.checked invece di e.target.value
  // ─────────────────────────────────────────────────────────
  const handleChange = (e) => {
    // e.target.type === "checkbox" = è un checkbox, non un input testo
    const valore = e.target.type === "checkbox"
      ? e.target.checked    // per checkbox leggiamo true/false
      : e.target.value;     // per gli altri leggiamo il testo

    setFormData({
      ...formData,
      [e.target.name]: valore,
    });
  };

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: pulisciForm — azzera tutti i campi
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
  // FUNZIONE: handleSubmit — invia la registrazione al backend
  // ─────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setErrore("");


    // Controlliamo che tutti i campi di testo siano compilati
    const { abbonamento, ...campiTesto } = formData;
    const campiVuoti = Object.values(campiTesto).some((v) => !v.trim());
    if (campiVuoti) {
      setErrore("Compila tutti i campi obbligatori.");
      return;
    }

    setCaricamento(true);

    try {
      // Chiamiamo l'API di registrazione fornitore
      // formData contiene tutti i 12 campi inclusi partitaIva e abbonamento
      await registerFornitore(formData);

      setSuccesso(true);
      pulisciForm();

      // Dopo 2 secondi andiamo al login
      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (err) {
      setErrore(err.message || "Errore durante la registrazione.");
      pulisciForm();
    } finally {
      setCaricamento(false);
    }
  };

  // ─────────────────────────────────────────────────────────
  // RENDER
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

      {/* ── GRIGLIA CAMPI — 3 colonne come nel mockup ── */}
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

        {/* ── Campo Genere ── */}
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

        {/* ── Campo Telefono ── */}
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

        {/* ── Campo Codice Fiscale ── */}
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

        {/* ── Campo Password ── */}
        <div className="relative">
          <input
            type={mostraPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full text-lg p-4 pr-14 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
          />
          <button
            type="button"
            onClick={() => setMostraPassword(!mostraPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
          >
            {mostraPassword ? "🙈" : "👁️"}
          </button>
        </div>

        {/* ── Campo Data di Nascita ── */}
        <input
          type="date"
          name="dataNascita"
          value={formData.dataNascita}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

        {/* ── Campo Abbonamento ── */}
        {/* Questo è un campo booleano — usiamo un checkbox stilizzato */}
        {/* Nel backend si aspetta abbonamento: true/false */}
        <div className="flex items-center gap-3 p-4 border-2 border-gray-800 rounded-lg bg-white">
          <input
            type="checkbox"
            name="abbonamento"
            id="abbonamento"              // id serve per collegare la label
            checked={formData.abbonamento} // checked per checkbox, non value
            onChange={handleChange}
            // w-6 h-6 = checkbox più grande del solito per gli anziani
            className="w-6 h-6 accent-[#3bb8f0] cursor-pointer"
          />
          {/* htmlFor collega la label al checkbox — click sulla label = click sul checkbox */}
          <label htmlFor="abbonamento" className="text-lg text-gray-700 cursor-pointer">
            Abbonamento attivo
          </label>
        </div>

        {/* ── Campo Partita IVA ── */}
        <input
          type="text"
          name="partitaIvaFornitore"
          placeholder="Partita IVA"
          value={formData.partitaIvaFornitore}
          onChange={handleChange}
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

      </div>

      {/* ── MESSAGGI ERRORE / SUCCESSO ── */}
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

      {/* ── BOTTONE REGISTRATI ── */}
      <div className="mt-4 w-full max-w-sm">
        <button
          onClick={handleSubmit}
          disabled={caricamento}
          className="w-full py-4 text-xl font-bold rounded-xl bg-[#3bb8f0] text-white hover:bg-[#2da8e0] transition-colors shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {caricamento ? "Registrazione in corso..." : "REGISTRATI"}
        </button>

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
