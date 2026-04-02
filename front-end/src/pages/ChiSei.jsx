// ============================================================
// ChiSei.jsx — Pagina 3: Selezione del ruolo
// L'utente sceglie se registrarsi come UTENTE o FORNITORE
// In base alla scelta lo mandiamo al form di registrazione giusto
// ============================================================

import { useNavigate } from "react-router-dom";

function ChiSei() {
  // useNavigate per navigare alla pagina giusta dopo la scelta
  const navigate = useNavigate();

  return (
    // Contenitore principale — sfondo beige, tutto centrato
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col items-center justify-center gap-10 px-6">

      {/* ── TITOLO ── */}
      <h1 className="text-4xl font-bold text-gray-800">
        Chi sei?
      </h1>

      {/* ── LOGO ── */}
      <img
        src="/logo.png"
        alt="Senior Care Logo"
        className="w-40 h-auto"
      />

      {/* ── BOTTONI DI SCELTA ── */}
      {/* Usiamo un layout a pillola divisa come nel mockup Canva */}
      {/* overflow-hidden arrotonda i bordi del contenitore */}
      <div className="flex w-full max-w-md rounded-full overflow-hidden border-2 border-gray-800 shadow-lg">

        {/* Bottone UTENTE (sinistra della pillola) */}
        <button
          onClick={() => navigate("/register-utente")}
          // flex-1 = occupa metà spazio disponibile
          // bg-[#7ab87a] = verde salvia come nel mockup
          // border-r = bordo a destra che divide i due bottoni
          // py-8 = padding verticale grande per area di tocco ampia
          className="flex-1 py-8 text-2xl font-bold bg-[#7ab87a] text-white border-r border-gray-800 hover:bg-[#6aaa6a] transition-colors"
        >
          UTENTE
        </button>

        {/* Bottone FORNITORE (destra della pillola) */}
        <button
          onClick={() => navigate("/register-fornitore")}
          className="flex-1 py-8 text-2xl font-bold bg-[#7ab87a] text-white hover:bg-[#6aaa6a] transition-colors"
        >
          FORNITORE
        </button>

      </div>

      {/* Link per tornare indietro */}
      <button
        onClick={() => navigate("/")}
        className="text-gray-600 text-base underline hover:text-gray-800"
      >
        ← Torna indietro
      </button>

    </div>
  );
}

export default ChiSei;
