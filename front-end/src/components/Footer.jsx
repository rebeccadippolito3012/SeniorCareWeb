// ============================================================
// Footer.jsx — Barra in fondo alla pagina con contatti, social,
//              link a Privacy Policy e Termini & Condizioni
// ============================================================

// Hook di React Router per navigare tra le pagine senza ricaricare la pagina
import { useNavigate } from "react-router-dom";

function Footer() {
  // navigate è la funzione che permette di cambiare pagina programmaticamente
  const navigate = useNavigate();

  return (
    // Elemento HTML semantico <footer>
    // bg-black = sfondo nero | text-white = testo bianco | py-6 = padding verticale
    // mt-auto = si spinge in fondo se il contenitore usa flexbox colonna
    <footer className="bg-black text-white py-6 mt-auto">

      {/* Contenitore centrato con larghezza massima 5xl */}
      {/* flex items-center justify-between = le 4 colonne si distribuiscono orizzontalmente */}
      <div className="max-w-5xl mx-auto px-10 flex items-center justify-between gap-8">

        {/* ── COLONNA 1: Numero di telefono + loghi metodi di pagamento ── */}
        <div className="flex flex-col gap-3">

          {/* Riga Telefono: etichetta in grassetto + link cliccabile per chiamare */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-base whitespace-nowrap">TELEFONO:</span>
            {/* href="tel:..." apre il telefono del dispositivo con il numero precompilato */}
            <a href="tel:1234567890" className="text-white hover:text-[#3bb8f0] transition-colors text-base">
              1234567890
            </a>
          </div>

          {/* Riga Pagamenti: etichetta + immagine con i loghi Visa/Mastercard */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-base whitespace-nowrap">PAGAMENTI:</span>
            {/* h-8 = altezza fissa | object-contain = mantiene le proporzioni dell'immagine */}
            <img src="/mastercard_visa.png" alt="Visa e Mastercard" className="h-8 object-contain" />
          </div>
        </div>

        {/* ── COLONNA 2: Indirizzo email + numero FAX ── */}
        <div className="flex flex-col gap-3">

          {/* Riga Email: etichetta + link mailto che apre il client di posta */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-base whitespace-nowrap">EMAIL:</span>
            {/* href="mailto:..." apre il programma email predefinito */}
            <a
              href="mailto:seniorcare691@gmail.com"
              className="text-white hover:text-[#3bb8f0] underline transition-colors text-base"
            >
              seniorcare691@gmail.com
            </a>
          </div>

          {/* Riga FAX: etichetta + numero statico (non cliccabile) */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-base">FAX:</span>
            <span className="text-base">0112361084</span>
          </div>
        </div>

        {/* ── COLONNA 3: Icone social (Instagram e WhatsApp) disposte verticalmente ── */}
        <div className="flex flex-col items-center gap-3">

          {/* Link Instagram: si apre in una nuova scheda */}
          {/* target="_blank" = nuova scheda | rel="noopener noreferrer" = sicurezza */}
          <a
            href="https://www.instagram.com/seniorcare691?igsh=MWNiN3h1aWRreXhpbA=="
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-75 transition-opacity"
          >
            {/* Icona Instagram come immagine PNG (w-12 h-12 = 48×48 px) */}
            <img src="/instagram.png" alt="Instagram" className="w-12 h-12 object-contain" />
          </a>

          {/* Link WhatsApp: apre una chat precompilata con un messaggio di benvenuto */}
          {/* wa.me è l'URL ufficiale di WhatsApp per i link diretti */}
          <a
            href="https://wa.me/3245686586?text=Buongiorno%20vorrei%20informazioni."
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-75 transition-opacity"
          >
            <img src="/whatsapp.png" alt="WhatsApp" className="w-12 h-12 object-contain" />
          </a>
        </div>

        {/* ── COLONNA 4: Bottoni per navigare a Privacy Policy e Termini & Condizioni ── */}
        {/* items-end = allinea i bottoni a destra */}
        <div className="flex flex-col items-end gap-2">

          {/* Bottone Privacy: naviga alla rotta /privacy-policy senza ricaricare la pagina */}
          <button
            onClick={() => navigate("/privacy-policy")}
            className="text-white text-sm font-bold hover:text-[#3bb8f0] transition-colors whitespace-nowrap"
          >
            PRIVACY &amp; POLICY  {/* &amp; è l'entità HTML per il carattere & */}
          </button>

          {/* Bottone Termini: naviga alla rotta /termini-condizioni */}
          <button
            onClick={() => navigate("/termini-condizioni")}
            className="text-white text-sm font-bold hover:text-[#3bb8f0] transition-colors whitespace-nowrap"
          >
            TERMINI &amp; CONDIZIONI
          </button>
        </div>

      </div>

      {/* ── RIGA DEL COPYRIGHT ── */}
      {/* Separata dal contenuto principale da un bordo superiore grigio */}
      {/* text-center = centrato | text-xs = carattere molto piccolo | mt-6 = margine sopra */}
      <div className="text-center text-gray-500 text-xs mt-6 border-t border-gray-800 pt-4">
        © 2026 Senior Care — Tutti i diritti riservati
      </div>

    </footer>
  );
}

export default Footer;
