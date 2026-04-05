// ============================================================
// ChiSei.jsx — Pagina 3: Selezione del ruolo
// L'utente sceglie se registrarsi come UTENTE o FORNITORE
// In base alla scelta lo mandiamo al form di registrazione corretto
// ============================================================

// useNavigate è il hook di React Router per navigare tra le pagine senza ricaricare
import { useNavigate } from "react-router-dom";

function ChiSei() {
  // navigate è la funzione che useremo per cambiare pagina al click dei bottoni
  const navigate = useNavigate();

  return (
    // Contenitore principale — sfondo verde chiaro, layout a colonna centrato
    // min-h-screen = occupa almeno tutta l'altezza della finestra
    // gap-10 = spazio di 40px tra i vari blocchi figli
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col items-center justify-center gap-10 px-6">

      {/* ── TITOLO DELLA PAGINA ── */}
      <h1 className="text-4xl font-bold text-gray-800">
        Chi sei?
      </h1>

      {/* ── LOGO ── */}
      {/* Stesso logo della schermata di benvenuto per coerenza visiva */}
      <img
        src="/logo.png"
        alt="Senior Care Logo"
        // w-40 = 160px, leggermente più piccolo rispetto alla pagina di benvenuto
        className="w-40 h-auto"
      />

      {/* ── BOTTONI DI SCELTA RUOLO ── */}
      {/* Layout a "pillola divisa": due bottoni affiancati dentro un contenitore con bordi arrotondati */}
      {/* overflow-hidden è fondamentale: fa sì che i bordi arrotondati del div padre
          "taglino" gli angoli dei bottoni figli, creando l'effetto pillola */}
      {/* border-2 border-gray-800 = bordo scuro tutto intorno alla pillola */}
      <div className="flex w-full max-w-md rounded-full overflow-hidden border-2 border-gray-800 shadow-lg">

        {/* Bottone UTENTE — lato sinistro della pillola */}
        <button
          // Porta al form di registrazione per utenti normali (anziani)
          onClick={() => navigate("/register-utente")}
          // flex-1 = occupa esattamente metà dello spazio disponibile (l'altro metà va al bottone FORNITORE)
          // bg-[#7ab87a] = verde salvia, colore secondario del tema
          // border-r border-gray-800 = bordo verticale a destra che separa visivamente i due bottoni
          // py-8 = padding verticale molto grande → area di tocco ampia, accessibile per anziani
          // hover:bg-[#6aaa6a] = verde più scuro al passaggio del mouse
          // transition-colors = cambio colore animato
          className="flex-1 py-8 text-2xl font-bold bg-[#7ab87a] text-white border-r border-gray-800 hover:bg-[#6aaa6a] transition-colors"
        >
          UTENTE
        </button>

        {/* Bottone FORNITORE — lato destro della pillola */}
        <button
          // Porta al form di registrazione per i fornitori di servizi
          onClick={() => navigate("/register-fornitore")}
          // Stesso stile del bottone UTENTE ma senza border-r (è il bottone a destra)
          className="flex-1 py-8 text-2xl font-bold bg-[#7ab87a] text-white hover:bg-[#6aaa6a] transition-colors"
        >
          FORNITORE
        </button>

      </div>

      {/* ── LINK DI RITORNO ── */}
      {/* Stile testuale (non bottone vero) per gerarchia visiva:
          l'azione principale sono i due bottoni grandi, questo è secondario */}
      <button
        onClick={() => navigate("/")}
        // text-gray-600 = grigio neutro, poco appariscente
        // underline = sottolineato per indicare che è cliccabile (convenzione link)
        // hover:text-gray-800 = diventa più scuro al passaggio del mouse
        className="text-gray-600 text-base underline hover:text-gray-800"
      >
        ← Torna indietro
      </button>

    </div>
  );
}

export default ChiSei;
