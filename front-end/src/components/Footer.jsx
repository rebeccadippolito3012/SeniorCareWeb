// ============================================================
// Footer.jsx — Barra in fondo alla pagina con contatti, social,
//              link a Privacy Policy e Termini & Condizioni
// ============================================================

// Importo l'hook useNavigate da React Router
// Serve per cambiare pagina SENZA ricaricare il sito
import { useNavigate } from "react-router-dom";

function Footer() {

  // Creo la funzione navigate che mi permette di fare redirect tra le pagine
  const navigate = useNavigate();

  return (
    // Tag HTML <footer> → semanticamente indica il piè di pagina
    // bg-black = sfondo nero
    // text-white = testo bianco
    // py-6 = padding sopra e sotto
    // mt-auto = spinge il footer in basso (utile con flex layout)
    <footer className="bg-black text-white py-6 mt-auto">

      {/* Contenitore principale centrato */}
      {/* max-w-5xl = larghezza massima */}
      {/* mx-auto = centrato orizzontalmente */}
      {/* px-10 = padding laterale */}
      {/* flex = attiva flexbox */}
      {/* items-center = allineamento verticale */}
      {/* justify-between = distribuisce le colonne */}
      {/* gap-8 = spazio tra le colonne */}
      <div className="max-w-5xl mx-auto px-10 flex items-center justify-between gap-8">

        {/* ───────── COLONNA 1 ───────── */}
        {/* Contiene telefono e metodi di pagamento */}
        {/* flex-col = elementi in verticale */}
        {/* gap-3 = spazio tra righe */}
        <div className="flex flex-col gap-3">

          {/* Riga TELEFONO */}
          {/* flex = elementi in orizzontale */}
          {/* items-center = allineati verticalmente */}
          {/* gap-2 = spazio tra label e numero */}
          <div className="flex items-center gap-2">

            {/* Etichetta TELEFONO */}
            {/* font-bold = grassetto */}
            {/* text-base = dimensione standard */}
            {/* whitespace-nowrap = non va a capo */}
            <span className="font-bold text-base whitespace-nowrap">
              TELEFONO:
            </span>

            {/* Link cliccabile */}
            {/* tel: apre il telefono (utile su mobile) */}
            {/* hover = cambia colore al passaggio */}
            <a
              href="tel:1234567890"
              className="text-white hover:text-[#3bb8f0] transition-colors text-base"
            >
              1234567890
            </a>

          </div>

          {/* Riga PAGAMENTI */}
          <div className="flex items-center gap-2">

            {/* Etichetta */}
            <span className="font-bold text-base whitespace-nowrap">
              PAGAMENTI:
            </span>

            {/* Immagine carte */}
            {/* h-8 = altezza */}
            {/* object-contain = mantiene proporzioni */}
            <img
              src="/mastercard_visa.png"
              alt="Visa e Mastercard"
              className="h-8 object-contain"//altezza 8 (32px) e mantiene proporzioni
            />

          </div>

        </div>

        {/* ───────── COLONNA 2 ───────── */}
        {/* Contiene email e fax */}
        <div className="flex flex-col gap-3">

          {/* Riga EMAIL */}
          <div className="flex items-center gap-2">

            <span className="font-bold text-base whitespace-nowrap">
              EMAIL:
            </span>

            {/* mailto apre il client email */}
            <a
              href="mailto:seniorcare691@gmail.com"
              className="text-white hover:text-[#3bb8f0] underline transition-colors text-base"
            >
              seniorcare691@gmail.com
            </a>

          </div>

          {/* Riga FAX */}
          <div className="flex items-center gap-2">

            <span className="font-bold text-base">
              FAX:
            </span>

            {/* Numero statico (non cliccabile) */}
            <span className="text-base">
              0112361084
            </span>

          </div>

        </div>

        {/* ───────── COLONNA 3 ───────── */}
        {/* Social (Instagram + WhatsApp) */}
        {/* items-center = centrati */}
        <div className="flex flex-col items-center gap-3">

          {/* Instagram */}
          {/* target="_blank" = nuova scheda */}
          {/* rel sicurezza */}
          <a
            href="https://www.instagram.com/seniorcare691?igsh=MWNiN3h1aWRreXhpbA=="
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-75 transition-opacity"
          >

            {/* Icona */}
            <img
              src="/instagram.png"
              alt="Instagram"
              className="w-12 h-12 object-contain"
            />

          </a>

          {/* WhatsApp */}
          {/* wa.me = link ufficiale */}
          <a
            href="https://wa.me/3245686586?text=Buongiorno%20vorrei%20informazioni."
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-75 transition-opacity"
          >

            <img
              src="/whatsapp.png"
              alt="WhatsApp"
              className="w-12 h-12 object-contain"
            />

          </a>

        </div>

        {/* ───────── COLONNA 4 ───────── */}
        {/* Bottoni navigazione */}
        {/* items-end = allineati a destra */}
        <div className="flex flex-col items-end gap-2">

          {/* Bottone Privacy */}
          {/* onClick usa navigate per cambiare pagina */}
          <button
            onClick={() => navigate("/privacy-policy")}
            className="text-white text-sm font-bold hover:text-[#3bb8f0] transition-colors whitespace-nowrap"
          >
            PRIVACY &amp; POLICY
          </button>

          {/* Bottone Termini */}
          <button
            onClick={() => navigate("/termini-condizioni")}
            className="text-white text-sm font-bold hover:text-[#3bb8f0] transition-colors whitespace-nowrap"
          >
            TERMINI &amp; CONDIZIONI
          </button>

        </div>

      </div>

      {/* ───────── COPYRIGHT ───────── */}
      {/* text-center = centrato */}
      {/* text-gray-500 = grigio */}
      {/* text-xs = piccolo */}
      {/* border-t = linea sopra */}
      <div className="text-center text-gray-500 text-xs mt-6 border-t border-gray-800 pt-4">
        © 2026 Senior Care — Tutti i diritti riservati
      </div>

    </footer>
  );
}

// Esporto il componente per usarlo nell'app
export default Footer;