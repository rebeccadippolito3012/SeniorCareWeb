// ============================================================
// Login.jsx — Pagina 2: Form di Login
// L'utente inserisce email e password
// Dopo il login controlliamo se è fornitore o anziano
// e lo mandiamo alla homepage giusta
// ============================================================

// useState = gestisce i dati che cambiano (form, errori, loading)
import { useState } from "react";

// useNavigate = per cambiare pagina dopo il login
import { useNavigate } from "react-router-dom";

// Importiamo le funzioni API che abbiamo scritto in authApi.js
import { login, isFornitore } from "../api/authApi";

function Login() {
  // ── STATI DEL COMPONENTE ──

  // formData contiene i valori dei campi del form
  // Inizializziamo con stringhe vuote (form pulito all'inizio)
  const [formData, setFormData] = useState({
    email: "",       // campo email
    password: "",    // campo password
  });

  // errore contiene il messaggio di errore da mostrare all'utente
  // stringa vuota = nessun errore
  const [errore, setErrore] = useState("");

  // caricamento diventa true mentre aspettiamo la risposta dal backend
  // serve per disabilitare il bottone e mostrare "Attendere..."
  const [caricamento, setCaricamento] = useState(false);

  // mostraPassword controlla se la password è visibile o nascosta
  const [mostraPassword, setMostraPassword] = useState(false);

  // useNavigate per cambiare pagina
  const navigate = useNavigate();

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleChange
  // Viene chiamata ogni volta che l'utente scrive in un campo
  // Aggiorna solo il campo che è stato modificato
  // ─────────────────────────────────────────────────────────
  const handleChange = (e) => {
    setFormData({
      // ... spread operator — copia tutti i campi esistenti
      ...formData,
      // [e.target.name] = il nome del campo (es. "email" o "password")
      // e.target.value = quello che ha scritto l'utente
      [e.target.name]: e.target.value,
    });
  };

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleSubmit
  // Viene chiamata quando l'utente clicca "ACCEDI"
  // 1. Chiama l'API di login
  // 2. Controlla se è fornitore o anziano
  // 3. Reindirizza alla homepage giusta
  // ─────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    // Puliamo eventuali errori precedenti
    setErrore("");

    // Validazione base — controlliamo che i campi non siano vuoti
    if (!formData.email || !formData.password) {
      setErrore("Inserisci email e password.");
      return; // usciamo dalla funzione senza chiamare l'API
    }

    // Attiviamo lo stato di caricamento (mostra "Attendere...")
    setCaricamento(true);

    try {
      // ── STEP 1: chiamata all'API di login ──
      // Mandiamo email e password al backend
      await login(formData.email, formData.password);

      // Se arriviamo qui il login è andato a buon fine
      // Salviamo nel sessionStorage che l'utente è loggato
      // sessionStorage si svuota alla chiusura del browser
      sessionStorage.setItem("loggato", "true");

      // ── STEP 2: controlliamo se è fornitore o anziano ──
      // Chiamiamo l'API IsUtenteFornitore che restituisce true/false
      const fornitore = await isFornitore();

      // ── STEP 3: salviamo il tipo utente e reindirizziamo alla homepage giusta ──
      // tipoUtente viene letto da NavbarAdattiva per mostrare la navbar corretta
      // anche nelle pagine condivise (ChiSiamo, Contatti)
      if (fornitore) {
        sessionStorage.setItem("tipoUtente", "fornitore");
        navigate("/home-fornitore");
      } else {
        sessionStorage.setItem("tipoUtente", "anziano");
        navigate("/home-anziano");
      }

    } catch (err) {
      // Se il login fallisce (credenziali errate, server offline, ecc.)
      // mostriamo il messaggio di errore all'utente
      setErrore(err.message || "Errore durante il login. Riprova.");
    } finally {
      // finally viene eseguito SEMPRE (sia in caso di successo che errore)
      // Disattiviamo lo stato di caricamento
      setCaricamento(false);
    }

    // ── PULIAMO IL FORM dopo il tentativo ──
    // Azzeriamo i campi per sicurezza (la password soprattutto)
    setFormData({ email: "", password: "" });
  };

  // ─────────────────────────────────────────────────────────
  // RENDER — quello che viene mostrato a schermo
  // ─────────────────────────────────────────────────────────
  return (
    // Contenitore principale — sfondo beige, tutto centrato
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col items-center justify-center gap-8 px-6">

      {/* ── LOGO ── */}
      <img
        src="/logo.png"
        alt="Senior Care Logo"
        className="w-40 h-auto"
      />

      {/* ── FORM DI LOGIN ── */}
      {/* w-full max-w-sm = larghezza massima 384px, centrato */}
      <div className="flex flex-col gap-5 w-full max-w-sm">

        {/* Campo Email */}
        <input
          // type="email" attiva la tastiera email su mobile e valida il formato
          type="email"
          // name="email" è usato da handleChange per capire quale campo aggiornare
          name="email"
          // placeholder = testo grigio visibile quando il campo è vuoto
          placeholder="Email"
          // value = valore controllato da React (sempre aggiornato con lo stato)
          value={formData.email}
          // onChange = chiama handleChange ad ogni tasto premuto
          onChange={handleChange}
          // text-lg = testo grande per leggibilità degli anziani
          // p-4 = padding interno generoso per area di tocco più grande
          // border-2 border-gray-800 = bordo scuro come nel mockup
          className="text-lg p-4 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
        />

        {/* Campo Password con toggle mostra/nascondi */}
        {/* relative = necessario per posizionare il bottone occhio dentro il campo */}
        <div className="relative">
          <input
            // type cambia dinamicamente: "password" nasconde, "text" mostra
            type={mostraPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            // pr-14 = padding a destra per fare spazio al bottone occhio
            className="w-full text-lg p-4 pr-14 border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:border-[#3bb8f0] transition-colors"
          />

          {/* Bottone per mostrare/nascondere la password */}
          <button
            // type="button" evita che il click invii il form
            type="button"
            onClick={() => setMostraPassword(!mostraPassword)}
            // absolute = posizionato in modo assoluto rispetto al div parent
            // right-4 top-1/2 -translate-y-1/2 = centrato verticalmente a destra
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
          >
            {/* Mostriamo un'icona diversa in base allo stato */}
            {mostraPassword ? "🙈" : "👁️"}
          </button>
        </div>

        {/* Messaggio di errore — visibile solo se errore non è vuoto */}
        {/* && è il modo React di fare "mostra solo se la condizione è vera" */}
        {errore && (
          <p className="text-red-600 text-base text-center font-medium">
            {errore}
          </p>
        )}

        {/* Bottone ACCEDI */}
        <button
          onClick={handleSubmit}
          // disabled = il bottone non è cliccabile mentre carica
          disabled={caricamento}
          // opacity-70 cursor-not-allowed = feedback visivo quando disabilitato
          className="py-4 text-xl font-bold rounded-xl bg-[#3bb8f0] text-white hover:bg-[#2da8e0] transition-colors shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {/* Mostriamo testo diverso in base allo stato di caricamento */}
          {caricamento ? "Attendere..." : "ACCEDI"}
        </button>

        {/* Link per tornare indietro */}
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
