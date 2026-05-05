// ============================================================
// Benvenuto.jsx — Pagina 1: Schermata di benvenuto
// È la prima pagina che vede l'utente quando apre l'app
// Ha due bottoni: ACCEDI e REGISTRATI
// ============================================================

// useNavigate è il hook di React Router per cambiare pagina programmaticamente
// A differenza di window.location.href, non causa il ricaricamento completo della pagina
// ma aggiorna solo il componente visualizzato (comportamento tipico delle SPA)
import { useNavigate } from "react-router-dom";

function Benvenuto() {
  // Inizializziamo il hook: navigate è una funzione che accetta un path
  // es. navigate("/login") porta l'utente alla rotta /login
  const navigate = useNavigate();

  return (
    // Contenitore principale — occupa tutta l'altezza dello schermo (min-h-screen)
    // bg-[#f0f4e8] = sfondo verde chiarissimo/beige (colore personalizzato con la sintassi [] di Tailwind)
    // flex flex-col = layout a colonna (figli impilati verticalmente)
    // items-center = allinea i figli al centro orizzontalmente
    // justify-center = allinea i figli al centro verticalmente
    // gap-8 = spazio di 32px tra gli elementi figli
    // px-6 = padding orizzontale per evitare che il contenuto tocchi i bordi su mobile
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col items-center justify-center gap-8 px-6">

      {/* ── SEZIONE LOGO E TITOLO ── */}
      <div className="flex flex-col items-center gap-4">

        {/* Titolo di benvenuto */}
        <h1 className="text-4xl font-bold text-gray-800 text-center">
          Benvenuto/a in
        </h1>

        {/* Logo dell'app — il file logo.png va messo nella cartella public/
            I file in public/ sono serviti direttamente dal server come asset statici:
            si referenziano con "/" senza bisogno di import */}
        <img
          src="/logo.png"
          alt="Senior Care Logo"
          // w-48 = larghezza 192px — abbastanza grande da essere visibile a colpo d'occhio
          // h-auto = mantiene le proporzioni originali dell'immagine
          className="w-48 h-auto"
        />

      </div>

      {/* ── SEZIONE BOTTONI ── */}
      {/* w-full = occupa tutta la larghezza disponibile */}
      {/* max-w-sm = ma non supera mai 384px (evita bottoni troppo larghi su desktop) */}
      <div className="flex flex-col gap-4 w-full max-w-sm">

        {/* Bottone ACCEDI — porta alla pagina di login */}
        <button
          // La arrow function dentro onClick viene chiamata solo al click,
          // non al momento del rendering (se scrivessimo navigate("/login") senza ()=>
          // verrebbe eseguito subito durante il render — errore comune)
          onClick={() => navigate("/login")}
          // py-4 = padding verticale generoso → area di tocco grande, importante per utenti anziani
          // text-xl = testo grande per leggibilità
          // rounded-xl = angoli molto arrotondati, stile moderno e amichevole
          // bg-[#3bb8f0] = azzurro vivace (colore brand dell'app)
          // hover:bg-[#2da8e0] = versione leggermente più scura al passaggio del mouse (feedback visivo)
          // transition-colors = la transizione di colore è animata in modo fluido (0.15s default Tailwind)
          // shadow-md = ombra media per dare profondità al bottone
          className="py-4 text-xl font-bold rounded-xl bg-green-500 text-white hover:bg-green-600 transition-colors shadow-md"
        >
          ACCEDI
        </button>

        {/* Bottone REGISTRATI — porta alla pagina di scelta del ruolo (ChiSei) */}
        <button
          onClick={() => navigate("/chi-sei")}
          // Stesso stile del bottone ACCEDI per coerenza visiva
          className="py-4 text-xl font-bold rounded-xl bg-[#3bb8f0] text-white hover:bg-[#2da8e0] transition-colors shadow-md"
        >
          REGISTRATI
        </button>

      </div>

    </div>
  );
}

// Esportazione di default: permette ad App.jsx di importare il componente con qualsiasi nome
// es. import Benvenuto from "./pages/Benvenuto"
export default Benvenuto;
