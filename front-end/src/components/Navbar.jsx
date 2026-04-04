// ============================================================
// Navbar.jsx — Barra di navigazione superiore
// Struttura: Logo | Barra ricerca | Link nav | Profilo utente
// Il logo Senior Care è cliccabile e torna alla home anziano
// "Servizi" naviga al catalogo completo (/tutti-servizi)
// "Contatti" e "Chi siamo" navigano alle pagine dedicate
//
// FIX: nomeUtente viene caricato direttamente qui dentro tramite
// getUser(), così funziona su TUTTE le pagine senza dipendere
// dalla prop passata dall'esterno.
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logout, getUser } from "../api/authApi";

function Navbar({ nomeUtente: nomeUtenteProp }) {

  const navigate = useNavigate();

  const [menuAperto, setMenuAperto] = useState(false);
  const [testoRicerca, setTestoRicerca] = useState("");
  const [nomeUtente, setNomeUtente] = useState(nomeUtenteProp || "");

  useEffect(() => {
    if (nomeUtenteProp) {
      setNomeUtente(nomeUtenteProp);
      return;
    }
    const caricaNome = async () => {
      try {
        const dati = await getUser();
        setNomeUtente(dati?.nome || "");
      } catch (err) {
        console.error("Navbar: errore nel caricare il nome utente", err);
      }
    };
    caricaNome();
  }, [nomeUtenteProp]);

  // Ricerca testo → /servizi?cerca=...
  const handleRicerca = (e) => {
    if (e.key === "Enter" && testoRicerca.trim()) {
      navigate(`/servizi?cerca=${encodeURIComponent(testoRicerca.trim())}`);
      setTestoRicerca("");
    }
  };

  const handleLogout = async () => {
    setMenuAperto(false);
    await logout();
  };

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-md">

      <div className="flex items-center px-6 py-2 gap-6">

        {/* ── LOGO ── */}
        <div
          onClick={() => navigate("/home-anziano")}
          className="flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0"
          style={{ minWidth: "90px" }}
        >
          <img src="/logo.png" alt="Senior Care" className="w-20 h-20 object-contain" />
          <span className="text-[#5a7a5a] font-bold text-lg mt-1">Senior Care</span>
        </div>

        {/* ── BARRA DI RICERCA (cerca per testo → /servizi) ── */}
        <div style={{ width: "360px", flexShrink: 0 }}>
          <div className="flex items-center border-2 border-gray-400 rounded-full px-4 py-2 bg-white">
            <span className="text-gray-500 mr-2">🔍</span>
            <input
              type="text"
              placeholder="Cerca per nome o per categoria di servizio..."
              value={testoRicerca}
              onChange={(e) => setTestoRicerca(e.target.value)}
              onKeyDown={handleRicerca}
              className="flex-1 text-sm outline-none text-gray-600 bg-transparent min-w-0"
            />
          </div>
        </div>

        {/* ── LINK DI NAVIGAZIONE ── */}
        <div className="flex-1 flex items-center justify-start pl-6 gap-8">

          {/* Servizi → catalogo completo con filtri e ordinamento */}
          <button
            onClick={() => navigate("/tutti-servizi")}
            className="text-gray-700 font-medium text-base hover:text-[#5a7a5a] transition-colors whitespace-nowrap"
          >
            Servizi
          </button>

          <button
            onClick={() => navigate("/contatti")}
            className="text-gray-700 font-medium text-base hover:text-[#5a7a5a] transition-colors whitespace-nowrap"
          >
            Contatti
          </button>

          <button
            onClick={() => navigate("/chi-siamo")}
            className="text-gray-700 font-medium text-base hover:text-[#5a7a5a] transition-colors whitespace-nowrap"
          >
            Chi siamo
          </button>

        </div>

        {/* ── MENU UTENTE ── */}
        <div className="relative flex-shrink-0">

          <button
            onClick={() => setMenuAperto(!menuAperto)}
            className="flex items-center gap-2 hover:bg-gray-100 rounded-lg px-2 py-1 transition-colors"
          >
            <div
              className="flex-shrink-0 rounded-full flex items-center justify-center"
              style={{ width: "44px", height: "44px", backgroundColor: "#d1d5db" }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="28" height="28" fill="none">
                <circle cx="16" cy="11" r="5" fill="#6b7280" />
                <path d="M6 28 C6 21 10 18 16 18 C22 18 26 21 26 28" fill="#6b7280" />
              </svg>
            </div>
            <span className="text-gray-700 font-medium text-sm whitespace-nowrap">
              ciao {nomeUtente || "nome utente"}!
            </span>
          </button>

          {menuAperto && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-50 overflow-hidden">

              <button
                onClick={() => { setMenuAperto(false); navigate("/profilo"); }}
                className="w-full text-left px-4 py-3 text-sm text-[#5a7a5a] font-medium hover:bg-gray-50 border-b border-gray-100 transition-colors"
              >
                Il mio profilo
              </button>

              <button
                onClick={() => { setMenuAperto(false); navigate("/mie-prenotazioni"); }}
                className="w-full text-left px-4 py-3 text-sm text-gray-600 hover:bg-gray-50 border-b border-gray-100 transition-colors"
              >
                Le mie prenotazioni
              </button>

              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 text-sm text-red-500 font-semibold hover:bg-red-50 transition-colors"
              >
                Logout
              </button>

            </div>
          )}

        </div>

      </div>
    </nav>
  );
}

export default Navbar;
