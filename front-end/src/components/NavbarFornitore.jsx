// ============================================================
// NavbarFornitore.jsx — Barra di navigazione per i fornitori di servizi
//
// Differenze rispetto a Navbar.jsx (navbar degli anziani):
//   - NON ha la barra di ricerca testuale
//   - Il logo porta a /home-fornitore invece di /home-anziano
//   - "I miei servizi" naviga a /servizi-fornitore
//   - "Il mio profilo" nel dropdown porta a /profilo-fornitore
//   - Le "Prenotazioni ricevute" sono nel dropdown (non nel menu principale)
//   - Il nome utente viene caricato autonomamente tramite getUser()
//     se la prop esterna non viene fornita
// ============================================================

// useState: stato locale (menu aperto/chiuso, nome utente)
// useEffect: eseguito al montaggio per caricare il nome dall'API
import { useState, useEffect } from "react";

// Hook di React Router per la navigazione tra le pagine
import { useNavigate } from "react-router-dom";

// logout: disconnette il fornitore e reindirizza al login
// getUser: recupera i dati del fornitore autenticato
import { logout, getUser } from "../api/authApi";

// La prop nomeUtente è opzionale: se non passata, il componente la recupera da solo
function NavbarFornitore({ nomeUtente: nomeUtenteProp }) {

  // Hook per la navigazione programmatica
  const navigate = useNavigate();

  // menuAperto: controlla la visibilità del dropdown del profilo
  const [menuAperto, setMenuAperto] = useState(false);

  // nomeUtente: nome visualizzato accanto all'icona utente
  // Inizializzato con la prop esterna se disponibile, altrimenti vuoto
  const [nomeUtente, setNomeUtente] = useState(nomeUtenteProp || "");

  // Effetto per caricare il nome utente all'avvio del componente
  useEffect(() => {
    // Se la prop è già stata fornita, non serve chiamare l'API: usiamo quella
    if (nomeUtenteProp) {
      setNomeUtente(nomeUtenteProp);
      return; // interrompe l'esecuzione dell'effect
    }

    // Funzione asincrona per recuperare il nome dall'API
    const caricaNome = async () => {
      try {
        const dati = await getUser(); // chiama l'endpoint autenticato
        // Optional chaining (?.) evita crash se dati è null
        setNomeUtente(dati?.nome || ""); // fallback a stringa vuota
      } catch (err) {
        // Logga l'errore senza bloccare l'interfaccia (es. sessione scaduta)
        console.error("NavbarFornitore: errore nel caricare il nome", err);
      }
    };

    caricaNome(); // esegue il caricamento
  }, [nomeUtenteProp]); // si ri-esegue solo se cambia la prop esterna

  // Gestisce il logout del fornitore: chiude il menu e chiama l'API
  const handleLogout = async () => {
    setMenuAperto(false); // chiude la tendina prima di procedere
    await logout();       // attende la disconnessione e il redirect
  };

  return (
    // sticky top-0 = rimane visibile in cima durante lo scroll
    // z-50 = si sovrappone a tutti gli altri elementi della pagina
    // overflow-visible = necessario per mostrare il dropdown oltre i bordi della navbar
    // w-full = occupa tutta la larghezza disponibile
    // bg-white shadow-md = stile di base con sfondo bianco e ombra

    <nav className="sticky top-0 z-50 bg-white shadow-md overflow-visible w-full">

      {/* Riga principale con tutti gli elementi affiancati */}
      <div className="flex items-center px-6 py-2 gap-6">

        {/* ── LOGO CLICCABILE ── */}
        {/* Porta alla home del fornitore (/home-fornitore), diversamente dalla Navbar anziano */}
        <div
          onClick={() => navigate("/home-fornitore")}
          className="flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0"
          style={{ minWidth: "90px" }} // larghezza minima per non comprimere il logo
        >
          <img src="/logo.png" alt="Senior Care" className="w-20 h-20 object-contain" />
          <span className="text-[#5a7a5a] font-bold text-lg mt-1">Senior Care</span>
        </div>

        {/* ── LINK DI NAVIGAZIONE (senza barra di ricerca) ── */}
        {/* flex-1 = occupa tutto lo spazio disponibile tra logo e menu utente */}
        <div className="flex-1 flex items-center justify-start pl-6 gap-8">

          {/* Link "I miei servizi": porta alla lista dei servizi pubblicati dal fornitore */}
          <button
            onClick={() => navigate("/servizi-fornitore")}
            className="text-gray-700 font-medium text-base hover:text-[#5a7a5a] transition-colors whitespace-nowrap"
          >
            I miei servizi
          </button>

          {/* Link "Contatti": pagina condivisa con informazioni di contatto */}
          <button
            onClick={() => navigate("/contatti")}
            className="text-gray-700 font-medium text-base hover:text-[#5a7a5a] transition-colors whitespace-nowrap"
          >
            Contatti
          </button>

          {/* Link "Chi siamo": pagina condivisa di presentazione dell'azienda */}
          <button
            onClick={() => navigate("/chi-siamo")}
            className="text-gray-700 font-medium text-base hover:text-[#5a7a5a] transition-colors whitespace-nowrap"
          >
            Chi siamo
          </button>

        </div>

        {/* ── MENU UTENTE (dropdown) ── */}
        {/* relative: necessario per il posizionamento assoluto del dropdown */}
        <div className="relative flex-shrink-0">

          {/* Bottone che apre/chiude la tendina del profilo */}
          <button
            onClick={() => setMenuAperto(!menuAperto)} // inverte lo stato a ogni click
            className="flex items-center gap-2 hover:bg-gray-100 rounded-lg px-2 py-1 transition-colors"
          >
            {/* Avatar: cerchio grigio con icona SVG neutra della persona */}
            <div
              className="flex-shrink-0 rounded-full flex items-center justify-center"
              style={{ width: "44px", height: "44px", backgroundColor: "#d1d5db" }}
            >
              {/* SVG icona utente: uguale a quella in Navbar.jsx per coerenza visiva */}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="28" height="28" fill="none">
                {/* Testa: cerchio centrato */}
                <circle cx="16" cy="11" r="5" fill="#6b7280" />
                {/* Busto: curva a Bézier che forma un semicerchio */}
                <path d="M6 28 C6 21 10 18 16 18 C22 18 26 21 26 28" fill="#6b7280" />
              </svg>
            </div>

            {/* Saluto con nome utente; mostra "nome utente" se non ancora caricato */}
            <span className="text-gray-700 font-medium text-sm whitespace-nowrap">
              ciao {nomeUtente || "nome utente"}!
            </span>
          </button>

          {/* Dropdown: renderizzato solo se menuAperto è true */}
          {menuAperto && (
            // Posizionato in basso a destra rispetto al bottone grazie a absolute right-0 top-full
            <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-50 overflow-hidden">

              {/* Voce "Il mio profilo": porta a /profilo-fornitore (diverso dall'anziano) */}
              <button
                onClick={() => { setMenuAperto(false); navigate("/profilo-fornitore"); }}
                className="w-full text-left px-4 py-3 text-sm text-[#5a7a5a] font-medium hover:bg-gray-50 border-b border-gray-100 transition-colors"
              >
                Il mio profilo
              </button>

              {/* Voce "Prenotazioni ricevute": lista delle prenotazioni fatte dagli anziani */}
              {/* Si trova solo nel dropdown, non nella barra di navigazione principale */}
              <button
                onClick={() => { setMenuAperto(false); navigate("/prenotazioni-fornitore"); }}
                className="w-full text-left px-4 py-3 text-sm text-gray-600 hover:bg-gray-50 border-b border-gray-100 transition-colors"
              >
                Prenotazioni ricevute
              </button>

              {/* Voce "Logout": disconnette il fornitore */}
              {/* text-red-500 = rosso per segnalare un'azione irreversibile */}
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

export default NavbarFornitore;
