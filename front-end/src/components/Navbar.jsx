// ============================================================
// Navbar.jsx — Barra di navigazione superiore per gli anziani
// Struttura: Logo | Barra di ricerca | Link di navigazione | Menu utente
//
// Il logo "Senior Care" è cliccabile e torna alla home dell'anziano.
// "Servizi" porta al catalogo completo (/tutti-servizi).
// "Contatti" e "Chi siamo" navigano alle rispettive pagine dedicate.
//
// Il nome utente viene caricato direttamente tramite getUser(),
// così funziona su tutte le pagine senza dipendere dalla prop esterna.
// ============================================================

// useState: gestisce lo stato locale del componente (menu aperto, testo ricerca, nome)
// useEffect: esegue codice dopo il rendering (qui carica il nome utente dall'API)
import { useState, useEffect } from "react";

// useNavigate: hook di React Router per cambiare pagina senza ricaricare
import { useNavigate } from "react-router-dom";

// logout: chiama l'API per disconnettere l'utente e reindirizza al login
// getUser: chiama l'API per ottenere i dati dell'utente autenticato
import { logout, getUser } from "../api/authApi";

// La prop nomeUtente è opzionale: se passata dall'esterno viene usata direttamente,
// altrimenti il componente la recupera da solo tramite getUser()
function Navbar({ nomeUtente: nomeUtenteProp }) {

  // Hook per la navigazione programmatica tra le rotte
  const navigate = useNavigate();

  // menuAperto: true = il dropdown del profilo utente è visibile
  const [menuAperto, setMenuAperto] = useState(false);

  // testoRicerca: valore corrente dell'input nella barra di ricerca
  const [testoRicerca, setTestoRicerca] = useState("");

  // nomeUtente: nome visualizzato accanto all'icona utente
  // Inizializzato con la prop se disponibile, altrimenti stringa vuota
  const [nomeUtente, setNomeUtente] = useState(nomeUtenteProp || "");

  // useEffect si attiva al montaggio del componente e ogni volta che cambia nomeUtenteProp
  useEffect(() => {
    // Se la prop è già stata fornita dall'esterno, non serve chiamare l'API
    if (nomeUtenteProp) {
      setNomeUtente(nomeUtenteProp);
      return; // esce dall'effect senza eseguire il resto
    }

    // Funzione asincrona per caricare il nome dall'API
    const caricaNome = async () => {
      try {
        const dati = await getUser(); // chiamata all'API di autenticazione
        // Optional chaining (?.) evita errori se dati è null o undefined
        setNomeUtente(dati?.nome || ""); // se nome non esiste, usa stringa vuota
      } catch (err) {
        // In caso di errore (es. sessione scaduta) logga senza bloccare l'interfaccia
        console.error("Navbar: errore nel caricare il nome utente", err);
      }
    };

    caricaNome(); // invoca la funzione asincrona
  }, [nomeUtenteProp]); // dipendenza: ri-esegue solo se la prop esterna cambia

  // Gestisce la ricerca testuale: quando l'utente preme Invio nella barra di ricerca
  // naviga a /servizi con il testo come parametro query nella URL
  const handleRicerca = (e) => {
    // e.key === "Enter": controlla che il tasto premuto sia Invio
    // trim(): rimuove spazi iniziali e finali prima di verificare che non sia vuoto
    if (e.key === "Enter" && testoRicerca.trim()) {
      // encodeURIComponent: codifica caratteri speciali per inserirli nella URL
      navigate(`/servizi?cerca=${encodeURIComponent(testoRicerca.trim())}`);
      setTestoRicerca(""); // svuota la barra dopo la ricerca
    }
  };

  // Gestisce il logout: chiude il menu a tendina e chiama l'API di disconnessione
  const handleLogout = async () => {
    setMenuAperto(false); // chiude la tendina prima di fare il logout
    await logout();       // attende il completamento del logout (reindirizza al login)
  };

  return (
    // sticky top-0 = la navbar rimane sempre visibile in cima durante lo scroll
    // z-50 = z-index alto per stare sopra tutti gli altri elementi della pagina
    // shadow-md = ombra leggera per staccarsi visivamente dal contenuto sottostante
    <nav className="sticky top-0 z-50 bg-white shadow-md">

      {/* Riga principale: tutti gli elementi affiancati orizzontalmente */}
      {/* gap-6 = spazio uniforme tra ogni elemento */}
      <div className="flex items-center px-6 py-2 gap-6">

        {/* ── LOGO CLICCABILE ── */}
        {/* onClick naviga alla home dell'anziano | cursor-pointer = cursore a mano */}
        {/* flex-shrink-0 = non si restringe quando la navbar è stretta */}
        <div
          onClick={() => navigate("/home-anziano")}
          className="flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0"
          style={{ minWidth: "90px" }} // larghezza minima per non comprimere il logo
        >
          {/* Immagine del logo: w-20 h-20 = 80×80 px | object-contain = non si distorce */}
          <img src="/logo.png" alt="Senior Care" className="w-20 h-20 object-contain" />
          {/* Nome dell'app sotto al logo, in verde scuro */}
          <span className="text-[#5a7a5a] font-bold text-lg mt-1">Senior Care</span>
        </div>

        {/* ── BARRA DI RICERCA ── */}
        {/* Larghezza fissa 360px e flex-shrink-0 per non restringersi */}
        <div style={{ width: "360px", flexShrink: 0 }}>
          {/* Contenitore con bordo e forma a pillola (rounded-full) */}
          <div className="flex items-center border-2 border-gray-400 rounded-full px-4 py-2 bg-white">
            {/* Icona lente di ingrandimento come emoji */}
            <span className="text-gray-500 mr-2">🔍</span>
            {/* Campo di testo per la ricerca */}
            <input
              type="text"
              placeholder="Cerca per nome o per categoria di servizio..."
              value={testoRicerca}               // valore controllato dallo stato
              onChange={(e) => setTestoRicerca(e.target.value)} // aggiorna lo stato a ogni battitura
              onKeyDown={handleRicerca}           // gestisce la pressione di Invio
              className="flex-1 text-sm outline-none text-gray-600 bg-transparent min-w-0"
              // outline-none = rimuove il bordo blu di focus predefinito del browser
              // bg-transparent = sfondo trasparente per non coprire il contenitore
            />
          </div>
        </div>

        {/* ── LINK DI NAVIGAZIONE ── */}
        {/* flex-1 = occupa tutto lo spazio rimanente tra la ricerca e il menu utente */}
        {/* justify-start pl-6 = i link partono da sinistra con un po' di rientro */}
        <div className="flex-1 flex items-center justify-start pl-6 gap-8">

          {/* Link "Servizi" → porta al catalogo completo con filtri e ordinamento */}
          <button
            onClick={() => navigate("/tutti-servizi")}
            className="text-gray-700 font-medium text-base hover:text-[#5a7a5a] transition-colors whitespace-nowrap"
          >
            Servizi
          </button>

          {/* Link "Contatti" → pagina con le informazioni di contatto */}
          <button
            onClick={() => navigate("/contatti")}
            className="text-gray-700 font-medium text-base hover:text-[#5a7a5a] transition-colors whitespace-nowrap"
          >
            Contatti
          </button>

          {/* Link "Chi siamo" → pagina di presentazione dell'azienda */}
          <button
            onClick={() => navigate("/chi-siamo")}
            className="text-gray-700 font-medium text-base hover:text-[#5a7a5a] transition-colors whitespace-nowrap"
          >
            Chi siamo
          </button>

        </div>

        {/* ── MENU UTENTE (dropdown) ── */}
        {/* relative: necessario per posizionare il dropdown in modo assoluto rispetto a questo div */}
        {/* flex-shrink-0: non si restringe mai */}
        <div className="relative flex-shrink-0">

          {/* Bottone che apre/chiude il menu a tendina */}
          {/* Alterna menuAperto tra true e false al click */}
          <button
            onClick={() => setMenuAperto(!menuAperto)}
            className="flex items-center gap-2 hover:bg-gray-100 rounded-lg px-2 py-1 transition-colors"
          >
            {/* Avatar utente: cerchio grigio con icona SVG di una persona */}
            <div
              className="flex-shrink-0 rounded-full flex items-center justify-center"
              style={{ width: "44px", height: "44px", backgroundColor: "#d1d5db" }}
            >
              {/* SVG: icona neutra con testa (cerchio) e busto (semicerchio) */}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="28" height="28" fill="none">
                {/* Testa: cerchio centrato a cx=16, cy=11, raggio 5 */}
                <circle cx="16" cy="11" r="5" fill="#6b7280" />
                {/* Busto: curva a Bézier cubica che forma un semicerchio simmetrico */}
                <path d="M6 28 C6 21 10 18 16 18 C22 18 26 21 26 28" fill="#6b7280" />
              </svg>
            </div>

            {/* Saluto con il nome utente: mostra "nome utente" se non ancora caricato */}
            <span className="text-gray-700 font-medium text-sm whitespace-nowrap">
              ciao {nomeUtente || "nome utente"}!
            </span>
          </button>

          {/* Dropdown del menu utente: visibile solo quando menuAperto è true */}
          {/* Rendering condizionale con &&: se menuAperto è false, non renderizza nulla */}
          {menuAperto && (
            // absolute right-0 top-full = posizionato appena sotto e a destra del bottone
            // shadow-xl = ombra pronunciata | z-50 = sopra tutto il resto
            <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-50 overflow-hidden">

              {/* Voce "Il mio profilo": porta alla pagina profilo dell'anziano */}
              <button
                onClick={() => { setMenuAperto(false); navigate("/profilo"); }}
                className="w-full text-left px-4 py-3 text-sm text-[#5a7a5a] font-medium hover:bg-gray-50 border-b border-gray-100 transition-colors"
              >
                Il mio profilo
              </button>

              {/* Voce "Le mie prenotazioni": lista delle prenotazioni dell'anziano */}
              <button
                onClick={() => { setMenuAperto(false); navigate("/mie-prenotazioni"); }}
                className="w-full text-left px-4 py-3 text-sm text-gray-600 hover:bg-gray-50 border-b border-gray-100 transition-colors"
              >
                Le mie prenotazioni
              </button>

              {/* Voce "Logout": disconnette l'utente e lo reindirizza al login */}
              {/* text-red-500 = testo rosso per evidenziare l'azione distruttiva */}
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
