// ============================================================
// Navbar.jsx — Barra di navigazione superiore
// Struttura: Logo | Barra ricerca | Link nav | Profilo utente
// Il logo Senior Care è cliccabile e torna alla home anziano
// "Contatti" e "Chi siamo" navigano alle pagine dedicate
// Icona utente neutra SVG senza tratti di genere
//
// FIX: nomeUtente viene caricato direttamente qui dentro tramite
// getUser(), così funziona su TUTTE le pagine senza dipendere
// dalla prop passata dall'esterno. La prop nomeUtente è mantenuta
// come fallback opzionale per retrocompatibilità.
// ============================================================

// importa useState (gestione stato locale) e useEffect (effetti collaterali) da React
import { useState, useEffect } from "react";
// importa useNavigate da react-router-dom per navigare tra le pagine senza ricaricare la pagina
import { useNavigate } from "react-router-dom";
// importa logout (svuota il token e reindirizza) e getUser (legge i dati dell'utente loggato) dall'API
import { logout, getUser } from "../api/authApi";

// definisce il componente Navbar — riceve la prop nomeUtente dall'esterno
// la rinominiamo subito in nomeUtenteProp per non confonderla con lo stato interno
function Navbar({ nomeUtente: nomeUtenteProp }) {

  // navigate è la funzione che permette di cambiare pagina programmaticamente (es. navigate("/servizi"))
  const navigate = useNavigate();

  // menuAperto: true = il menu a tendina dell'utente è visibile, false = nascosto
  // inizia chiuso (false)
  const [menuAperto, setMenuAperto] = useState(false);

  // testoRicerca: contiene il testo digitato dall'utente nella barra di ricerca
  // inizia vuoto ("")
  const [testoRicerca, setTestoRicerca] = useState("");

  // ─────────────────────────────────────────────────────────
  // FIX: stato interno per il nome — caricato qui dentro
  // così sopravvive alla navigazione tra pagine diverse
  // ─────────────────────────────────────────────────────────

  // nomeUtente: nome da mostrare nella navbar accanto a "ciao"
  // se la prop arriva già valorizzata la usiamo come valore iniziale, altrimenti partiamo con stringa vuota
  const [nomeUtente, setNomeUtente] = useState(nomeUtenteProp || "");

  // useEffect si esegue ogni volta che nomeUtenteProp cambia (array di dipendenze in fondo)
  useEffect(() => {

    // CASO 1: la pagina padre ha già passato il nome come prop (es. HomeAnziano)
    // lo mettiamo nello stato interno e usciamo subito, senza chiamare l'API
    if (nomeUtenteProp) {
      setNomeUtente(nomeUtenteProp); // aggiorna lo stato interno con il valore della prop
      return;                        // esce dall'effect, non serve chiamare getUser()
    }

    // CASO 2: la prop è vuota o undefined (siamo su una pagina che non la passa)
    // definiamo una funzione async per chiamare getUser() e recuperare il nome
    const caricaNome = async () => {
      try {
        const dati = await getUser();           // chiama GET /api/Utente/GetUser e aspetta la risposta
        setNomeUtente(dati?.nome || "");        // se dati.nome esiste lo salva, altrimenti salva stringa vuota
      } catch (err) {
        // se la chiamata fallisce (es. token scaduto) stampa l'errore in console senza far crashare l'app
        console.error("Navbar: errore nel caricare il nome utente", err);
      }
    };

    caricaNome(); // lancia effettivamente la funzione async appena definita

  }, [nomeUtenteProp]); // si ri-esegue ogni volta che nomeUtenteProp cambia valore

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleRicerca
  // Gestisce la pressione dei tasti nella barra di ricerca
  // ─────────────────────────────────────────────────────────
  const handleRicerca = (e) => {
    // controlla che il tasto premuto sia Invio E che ci sia del testo (trim rimuove spazi iniziali/finali)
    if (e.key === "Enter" && testoRicerca.trim()) {
      // naviga a /servizi aggiungendo il testo come parametro URL (?cerca=...)
      // encodeURIComponent trasforma caratteri speciali (es. spazi) in formato URL sicuro
      navigate(`/servizi?cerca=${encodeURIComponent(testoRicerca.trim())}`);
      setTestoRicerca(""); // svuota la barra di ricerca dopo la navigazione
    }
  };

  // ─────────────────────────────────────────────────────────
  // FUNZIONE: handleLogout
  // Gestisce il click sul bottone Logout
  // ─────────────────────────────────────────────────────────
  const handleLogout = async () => {
    setMenuAperto(false); // chiude il menu a tendina prima di fare logout
    await logout();       // chiama logout() da authApi: svuota il token e reindirizza a "/"
  };

  return (
    // <nav> = tag semantico HTML per la barra di navigazione
    // sticky top-0 = rimane incollata in cima alla pagina durante lo scroll
    // z-50 = si sovrappone a tutti gli altri elementi (indice z alto)
    // bg-white = sfondo bianco
    // shadow-md = ombra media sotto la navbar per dare profondità
    <nav className="sticky top-0 z-50 bg-white shadow-md">

      {/* Contenitore flex orizzontale: allinea logo, ricerca, link e profilo in riga */}
      {/* px-6 = padding orizzontale | py-2 = padding verticale | gap-6 = spazio tra i figli */}
      <div className="flex items-center px-6 py-2 gap-6">

        {/* ── SEZIONE LOGO + NOME SENIOR CARE ── */}
        {/* onClick naviga a /home-anziano quando si clicca sul logo */}
        {/* flex flex-col = dispone logo e testo in colonna (logo sopra, testo sotto) */}
        {/* cursor-pointer = mostra la mano al passaggio del mouse */}
        {/* hover:opacity-80 = diventa leggermente trasparente al hover */}
        {/* flex-shrink-0 = non si restringe mai anche se lo spazio è poco */}
        {/* minWidth 90px = larghezza minima garantita per non schiacciare logo e testo */}
        <div
          onClick={() => navigate("/home-anziano")}
          className="flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0"
          style={{ minWidth: "90px" }}
        >
          {/* immagine del logo presa da /public/logo.png */}
          {/* w-20 h-20 = 80x80px | object-contain = non taglia l'immagine */}
          <img src="/logo.png" alt="Senior Care" className="w-20 h-20 object-contain" />
          {/* testo "Senior Care" scritto sotto il logo in verde scuro */}
          {/* mt-1 = piccolo margine sopra per staccarsi dall'immagine */}
          <span className="text-[#5a7a5a] font-bold text-lg mt-1">Senior Care</span>
        </div>

        {/* ── SEZIONE BARRA DI RICERCA ── */}
        {/* width fisso 360px per non farla crescere troppo */}
        {/* flexShrink 0 = non si restringe mai */}
        <div style={{ width: "360px", flexShrink: 0 }}>

          {/* contenitore della barra: bordo grigio arrotondato (rounded-full = pillola) */}
          {/* flex items-center = icona lente e input affiancati e centrati verticalmente */}
          <div className="flex items-center border-2 border-gray-400 rounded-full px-4 py-2 bg-white">

            {/* icona lente di ingrandimento come emoji */}
            <span className="text-gray-500 mr-2">🔍</span>

            {/* campo di testo per la ricerca */}
            {/* value={testoRicerca} = valore controllato dallo stato React */}
            {/* onChange aggiorna lo stato ad ogni carattere digitato */}
            {/* onKeyDown chiama handleRicerca ad ogni tasto (intercetta Invio) */}
            {/* flex-1 = occupa tutto lo spazio disponibile nella barra */}
            {/* outline-none = rimuove il bordo blu di default del browser al focus */}
            {/* bg-transparent = sfondo trasparente per non coprire il bordo arrotondato */}
            {/* min-w-0 = permette al flex item di restringersi sotto la sua larghezza naturale */}
            <input
              type="text"
              placeholder="Cerca per nome o per  categoria di servizio..."
              value={testoRicerca}
              onChange={(e) => setTestoRicerca(e.target.value)}
              onKeyDown={handleRicerca}
              className="flex-1 text-sm outline-none text-gray-600 bg-transparent min-w-0"
            />
          </div>
        </div>

        {/* ── SEZIONE LINK DI NAVIGAZIONE ── */}
        {/* flex-1 = occupa tutto lo spazio rimasto tra la ricerca e il menu utente */}
        {/* justify-start = allinea i link a sinistra dentro la sezione */}
        {/* pl-6 = padding sinistro per staccare i link dalla barra di ricerca */}
        {/* gap-8 = spazio ampio tra i tre link */}
        <div className="flex-1 flex items-center justify-start pl-6 gap-8">

          {/* bottone Servizi: naviga a /servizi al click */}
          {/* hover:text-[#5a7a5a] = diventa verde al passaggio del mouse */}
          {/* whitespace-nowrap = non va mai a capo */}
          <button
            onClick={() => navigate("/servizi")}
            className="text-gray-700 font-medium text-base hover:text-[#5a7a5a] transition-colors whitespace-nowrap"
          >
            Servizi
          </button>

          {/* bottone Contatti: naviga a /contatti al click */}
          <button
            onClick={() => navigate("/contatti")}
            className="text-gray-700 font-medium text-base hover:text-[#5a7a5a] transition-colors whitespace-nowrap"
          >
            Contatti
          </button>

          {/* bottone Chi siamo: naviga a /chi-siamo al click */}
          <button
            onClick={() => navigate("/chi-siamo")}
            className="text-gray-700 font-medium text-base hover:text-[#5a7a5a] transition-colors whitespace-nowrap"
          >
            Chi siamo
          </button>

        </div>

        {/* ── SEZIONE MENU UTENTE (icona + nome + tendina) ── */}
        {/* relative = necessario per posizionare il menu a tendina rispetto a questo div */}
        {/* flex-shrink-0 = non si restringe mai */}
        <div className="relative flex-shrink-0">

          {/* bottone che apre e chiude il menu a tendina */}
          {/* onClick inverte il valore di menuAperto (true→false, false→true) */}
          {/* hover:bg-gray-100 = sfondo grigio chiaro al hover */}
          <button
            onClick={() => setMenuAperto(!menuAperto)}
            className="flex items-center gap-2 hover:bg-gray-100 rounded-lg px-2 py-1 transition-colors"
          >

            {/* cerchio grigio che fa da sfondo all'icona SVG dell'omino */}
            {/* flex-shrink-0 = non si restringe mai */}
            {/* rounded-full = cerchio perfetto */}
            {/* 44x44px = dimensione del cerchio */}
            {/* backgroundColor #d1d5db = grigio Tailwind 300 */}
            <div
              className="flex-shrink-0 rounded-full flex items-center justify-center"
              style={{ width: "44px", height: "44px", backgroundColor: "#d1d5db" }}
            >
              {/* SVG dell'omino neutro senza tratti di genere */}
              {/* viewBox "0 0 32 32" = canvas virtuale 32x32 su cui disegniamo */}
              {/* width/height 28px = dimensione reale resa nel browser */}
              {/* fill="none" = di default non riempie nulla (ogni forma ha il suo fill) */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 32 32"
                width="28"
                height="28"
                fill="none"
              >
                {/* cerchio per la testa: centrato in (16,11) con raggio 5 */}
                <circle cx="16" cy="11" r="5" fill="#6b7280" />
                {/* path curvo per il busto: semicerchio simmetrico che parte da (6,28) */}
                {/* C = curva di Bézier cubica — crea la forma arrotondata delle spalle */}
                <path
                  d="M6 28 C6 21 10 18 16 18 C22 18 26 21 26 28"
                  fill="#6b7280"
                />
              </svg>
            </div>

            {/* testo "ciao [nome]!" accanto all'icona */}
            {/* FIX: usa lo stato interno nomeUtente (non la prop diretta) */}
            {/* se nomeUtente è vuoto mostra il testo di fallback "nome utente" */}
            {/* whitespace-nowrap = non va mai a capo */}
            <span className="text-gray-700 font-medium text-sm whitespace-nowrap">
              ciao {nomeUtente || "nome utente"}!
            </span>

          </button>

          {/* ── MENU A TENDINA — renderizzato solo se menuAperto è true ── */}
          {/* && è il conditional rendering di React: se false non monta nulla nel DOM */}
          {menuAperto && (
            // contenitore della tendina posizionato in assoluto sotto il bottone
            // absolute right-0 = allineato al bordo destro del genitore relative
            // top-full = inizia subito sotto il bottone (al 100% dell'altezza del genitore)
            // mt-1 = piccolo spazio tra bottone e tendina
            // w-48 = larghezza fissa 192px
            // shadow-xl = ombra grande per dare profondità alla tendina
            // overflow-hidden = i bordi arrotondati tagliano i figli nei bordi
            <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-50 overflow-hidden">

              {/* voce "Il mio profilo": chiude il menu e naviga a /profilo */}
              {/* border-b = bordo inferiore per separare le voci */}
              {/* text-[#5a7a5a] = verde per evidenziare la voce principale */}
              <button
                onClick={() => { setMenuAperto(false); navigate("/profilo"); }}
                className="w-full text-left px-4 py-3 text-sm text-[#5a7a5a] font-medium hover:bg-gray-50 border-b border-gray-100 transition-colors"
              >
                Il mio profilo
              </button>

              {/* voce "Le mie prenotazioni": chiude il menu e naviga a /prenotazioni */}
              <button
                onClick={() => { setMenuAperto(false); navigate("/prenotazioni"); }}
                className="w-full text-left px-4 py-3 text-sm text-gray-600 hover:bg-gray-50 border-b border-gray-100 transition-colors"
              >
                Le mie prenotazioni
              </button>

              {/* voce "Logout": in rosso perché è un'azione distruttiva/irreversibile */}
              {/* chiama handleLogout che svuota il token e reindirizza alla home pubblica */}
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

// esporta il componente come default così le altre pagine possono importarlo con:
// import Navbar from "../components/Navbar"
export default Navbar;
