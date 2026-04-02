// ============================================================
// Benvenuto.jsx — Pagina 1: Schermata di benvenuto
// È la prima pagina che vede l'utente quando apre l'app
// Ha due bottoni: ACCEDI e REGISTRATI
// ============================================================

// useNavigate è il hook di React Router per cambiare pagina
// È come fare window.location.href ma senza ricaricare la pagina
import { useNavigate } from "react-router-dom";

function Benvenuto() {
  // useNavigate ci dà la funzione "navigate" per cambiare pagina
  const navigate = useNavigate();

  return (
    // Contenitore principale — occupa tutta l'altezza dello schermo
    // bg-[#f5f5dc] è il colore beige chiaro come nel mockup
    // flex flex-col = dispone i figli in colonna
    // items-center = centra orizzontalmente
    // justify-center = centra verticalmente
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col items-center justify-center gap-8 px-6">

      {/* ── SEZIONE LOGO E TITOLO ── */}
      <div className="flex flex-col items-center gap-4">

        {/* Testo di benvenuto sopra il logo */}
        <h1 className="text-4xl font-bold text-gray-800 text-center">
          Benvenuto/a in
        </h1>

        {/* Logo dell'app — preso dalla cartella public/ */}
        {/* /logo.png funziona perché il file è in public/ */}
        <img
          src="/logo.png"
          alt="Senior Care Logo"
          // w-48 = larghezza 192px — abbastanza grande da vedere bene
          className="w-48 h-auto"
        />

      </div>

      {/* ── SEZIONE BOTTONI ── */}
      {/* w-full max-w-sm = largo quanto lo schermo ma max 384px */}
      <div className="flex flex-col gap-4 w-full max-w-sm">

        {/* Bottone ACCEDI — porta alla pagina di login */}
        <button
          // onClick chiama navigate che cambia pagina senza ricaricare
          onClick={() => navigate("/login")}
          // py-4 = padding verticale grande per essere facile da toccare (anziani)
          // text-xl = testo grande per leggibilità
          // font-bold = grassetto
          // rounded-xl = bordi arrotondati
          // bg-[#5b9bd5] = blu come nel mockup di Canva
          // text-white = testo bianco
          // hover:bg-[#4a8ac4] = colore leggermente più scuro quando si passa sopra
          // transition-colors = animazione fluida sul cambio colore
          className="py-4 text-xl font-bold rounded-xl bg-[#3bb8f0] text-white hover:bg-[#2da8e0] transition-colors shadow-md"
        >
          ACCEDI
        </button>

        {/* Bottone REGISTRATI — porta alla pagina "Chi sei?" */}
        <button
          onClick={() => navigate("/chi-sei")}
          className="py-4 text-xl font-bold rounded-xl bg-[#3bb8f0] text-white hover:bg-[#2da8e0] transition-colors shadow-md"
        >
          REGISTRATI
        </button>

      </div>

    </div>
  );
}

// Esportiamo il componente così App.jsx può importarlo
export default Benvenuto;
