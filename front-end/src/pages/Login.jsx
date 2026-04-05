// ============================================================
// Login.jsx — Pagina 2: Form di Login
// L'utente inserisce email e password
// Dopo il login controlliamo se è fornitore o anziano
// e lo mandiamo alla homepage giusta
// ============================================================

// useState = gestisce i dati che cambiano (campi form, errori, stato caricamento, visibilità password)
import { useState } from "react";

// useNavigate = hook di React Router per cambiare pagina senza ricaricare
import { useNavigate } from "react-router-dom";

// login = chiama POST /api/auth/login e salva il token JWT nella sessionStorage
// isFornitore = chiama GET /api/Fornitore/IsUtenteFornitore e restituisce true/false
import { login, isFornitore } from "../api/authApi";

function Login() {

  // ── STATI DEL COMPONENTE ──

  // formData: oggetto con i valori dei campi del form
  // Usiamo un unico stato oggetto invece di due useState separati per email e password
  // → aggiornamento unificato con handleChange (pattern comune nei form React)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // errore: stringa con il messaggio di errore da mostrare all'utente
  // stringa vuota ("") = nessun errore → il paragrafo di errore non viene renderizzato
  const [errore, setErrore] = useState("");

  // caricamento: true mentre aspettiamo la risposta dal backend
  // Serve per disabilitare il bottone e mostrare "Attendere..." (feedback all'utente)
  const [caricamento, setCaricamento] = useState(false);

  // mostraPassword: controlla il type dell'input password ("password" o "text")
  const [mostraPassword, setMostraPassword] = useState(false);

  const navigate = useNavigate();

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleChange
  // Aggiorna il campo del form corrispondente al campo modificato dall'utente.
  // Grazie allo spread operator (...formData) gli altri campi restano invariati.
  // [e.target.name] è una "computed property key": usa il valore della variabile
  // come chiave dell'oggetto (es. name="email" → aggiorna formData.email)
  // ─────────────────────────────────────────────────────────
  const handleChange = (e) => {
    setFormData({
      ...formData,              // copia tutti i campi esistenti
      [e.target.name]: e.target.value, // sovrascrive solo il campo che è cambiato
    });
  };

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleSubmit
  // Gestisce il tentativo di login:
  //   1. Valida i campi (non vuoti)
  //   2. Chiama l'API di login → salva il token JWT
  //   3. Controlla se l'utente è fornitore o anziano
  //   4. Reindirizza alla homepage corretta
  // Il blocco try/catch/finally gestisce gli errori in modo robusto:
  //   - try: esegue le operazioni principali
  //   - catch: intercetta qualsiasi errore e lo mostra all'utente
  //   - finally: viene eseguito SEMPRE (successo o errore) → resetta caricamento
  // ─────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setErrore(""); // pulisce eventuali errori del tentativo precedente

    // Validazione lato client: evita chiamate API inutili con campi vuoti
    if (!formData.email || !formData.password) {
      setErrore("Inserisci email e password.");
      return; // interrompe la funzione, non prosegue con la chiamata API
    }

    setCaricamento(true); // attiva lo spinner/bottone disabilitato

    try {
      // ── STEP 1: login ──
      // Invia email e password al backend → se corrette, il token JWT viene
      // salvato nella sessionStorage direttamente dentro la funzione login()
      await login(formData.email, formData.password);

      // Segniamo esplicitamente nel sessionStorage che l'utente è loggato
      // Questo flag viene letto da altri componenti (es. NavbarAdattiva) per
      // sapere se mostrare le voci del menu "loggato" o "non loggato"
      sessionStorage.setItem("loggato", "true");

      // ── STEP 2: determina il ruolo ──
      // Chiamata separata dopo il login perché il ruolo non è incluso nel token
      const fornitore = await isFornitore(); // GET /api/Fornitore/IsUtenteFornitore → true/false

      // ── STEP 3: salva il tipo e naviga ──
      // tipoUtente viene letto da NavbarAdattiva nelle pagine condivise
      // (ChiSiamo, Contatti) per mostrare i link giusti nella navbar
      if (fornitore) {
        sessionStorage.setItem("tipoUtente", "fornitore");
        navigate("/home-fornitore");
      } else {
        sessionStorage.setItem("tipoUtente", "anziano");
        navigate("/home-anziano");
      }

    } catch (err) {
      // err.message proviene dal throw in authApi.js (es. "Credenziali errate. Riprova.")
      // Se per qualche motivo non c'è message, usiamo un fallback generico
      setErrore(err.message || "Errore durante il login. Riprova.");
    } finally {
      // viene eseguito sempre: sia dopo un login riuscito che dopo un errore
      setCaricamento(false);
    }

    // Azzeriamo i campi dopo ogni tentativo per sicurezza
    // (la password soprattutto non deve restare visibile nel campo)
    setFormData({ email: "", password: "" });
  };

  return (
    // Contenitore principale — sfondo verde chiaro, layout centrato verticalmente e orizzontalmente
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col items-center justify-center gap-8 px-6">

      {/* ── LOGO ── */}
      <img
        src="/logo.png"
        alt="Senior Care Logo"
        className="w-40 h-auto"
      />

      {/* ── FORM DI LOGIN ── */}
      {/* max-w-sm = larghezza massima 384px per evitare campi troppo larghi su desktop */}
      <div className="flex flex-col gap-5 w-full max-w-sm">

        {/* Campo Email */}
        <input
          type="email"       // su mobile apre la tastiera con @; il browser valida il formato base
          name="email"       // corrisponde alla chiave in formData → usato da handleChange
          placeholder="Email"
          value={formData.email}    // campo controllato: il valore è sempre sincronizzato con lo stato
          onChange={handleChange}   // aggiorna lo stato ad ogni tasto
          // text-lg + p-4 = testo e area di tocco grandi, pensati per utenti anziani
          // focus:border-[#3bb8f0] = bordo azzurro quando il campo è selezionato (feedback visivo)
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

        {/* Campo Password con bottone mostra/nascondi */}
        {/* relative sul div padre → permette di posizionare il bottone occhio in modo assoluto */}
        <div className="relative">
          <input
            type={mostraPassword ? "text" : "password"} // "text" mostra i caratteri, "password" li nasconde
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            // pr-14 = padding a destra extra per fare spazio al bottone occhio (non sovrapposto al testo)
            className="w-full text-lg p-4 pr-14 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
          />

          {/* Bottone occhio — mostra o nasconde la password */}
          <button
            type="button" // IMPORTANTE: senza type="button" il click invierebbe il form (comportamento default)
            onClick={() => setMostraPassword(!mostraPassword)} // toggle: inverte il booleano
            // absolute + right/top/translate = posizionato a destra, centrato verticalmente nel campo
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
          >
            {/* Emoji diversa in base allo stato: occhio aperto = visibile, scimmietta = nascosta */}
            {mostraPassword ? "🙈" : "👁️"}
          </button>
        </div>

        {/* Messaggio di errore — renderizzato solo se errore non è stringa vuota */}
        {/* Pattern React: {condizione && <JSX>} → JSX non viene renderizzato se condizione è falsa */}
        {errore && (
          <p className="text-red-600 text-base text-center font-medium">
            {errore}
          </p>
        )}

        {/* Bottone ACCEDI */}
        <button
          onClick={handleSubmit}
          disabled={caricamento} // disabilitato durante la chiamata API (evita doppi click)
          // disabled:opacity-70 = bottone visivamente sbiadito quando disabilitato
          // disabled:cursor-not-allowed = cursore a divieto per feedback intuitivo
          className="py-4 text-xl font-bold rounded-xl bg-[#3bb8f0] text-white hover:bg-[#2da8e0] transition-colors shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {/* Testo dinamico: "Attendere..." durante il caricamento, "ACCEDI" altrimenti */}
          {caricamento ? "Attendere..." : "ACCEDI"}
        </button>

        {/* Link per tornare alla pagina iniziale */}
        <button
          onClick={() => navigate("/")}
          className="text-gray-600 text-base underline text-center hover:text-gray-800"
        >
          ← Torna indietro
        </button>

      </div>

    </div>
  );
}

export default Login;
