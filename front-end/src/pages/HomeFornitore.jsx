// ============================================================
// HomeFornitore.jsx — Homepage del fornitore di servizi
// Questa pagina è visibile solo dopo il login come fornitore
// Per ora è una pagina placeholder — la svilupperemo dopo
// con gestione servizi, prenotazioni ricevute, controproposte ecc.
// ============================================================

import { useNavigate } from "react-router-dom";
import { logout } from "../api/authApi";

function HomeFornitore() {
  const navigate = useNavigate();

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleLogout — esegue il logout e torna alla home
  // ─────────────────────────────────────────────────────────
  const handleLogout = async () => {
    // Rimuoviamo il flag dal sessionStorage
    sessionStorage.removeItem("loggato");
    // Chiamiamo l'API logout
    await logout();
  };

  return (
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col items-center justify-center gap-6 px-6">

      {/* ── LOGO ── */}
      <img
        src="/logo.png"
        alt="Senior Care Logo"
        className="w-32 h-auto"
      />

      {/* ── MESSAGGIO DI BENVENUTO ── */}
      <h1 className="text-3xl font-bold text-gray-800 text-center">
        Benvenuto/a! 👋
      </h1>
      <p className="text-xl text-gray-600 text-center">
        Sei nella tua area personale come <strong>Fornitore</strong>.
      </p>
      <p className="text-gray-500 text-center">
        Qui potrai gestire i tuoi servizi, vedere le prenotazioni ricevute
        <br />
        e fare controproposte. Sezione in arrivo!
      </p>

      {/* ── BOTTONE LOGOUT ── */}
      <button
        onClick={handleLogout}
        className="mt-6 py-3 px-8 text-lg font-bold rounded-xl bg-red-400 text-white hover:bg-red-500 transition-colors shadow-md"
      >
        Esci (Logout)
      </button>

    </div>
  );
}

export default HomeFornitore;
