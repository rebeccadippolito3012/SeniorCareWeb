// ============================================================
// Footer.jsx — bottoni Privacy e Termini collegati alle rotte
// ============================================================

import { useNavigate } from "react-router-dom";

function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="bg-black text-white py-6 mt-auto">

      <div className="max-w-5xl mx-auto px-10 flex items-center justify-between gap-8">

        {/* ── COL 1: Telefono + Pagamenti ── */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-base whitespace-nowrap">TELEFONO:</span>
            <a href="tel:1234567890" className="text-white hover:text-[#3bb8f0] transition-colors text-base">
              1234567890
            </a>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-base whitespace-nowrap">PAGAMENTI:</span>
            <img src="/mastercard_visa.png" alt="Visa e Mastercard" className="h-8 object-contain" />
          </div>
        </div>

        {/* ── COL 2: Email + FAX ── */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-base whitespace-nowrap">EMAIL:</span>
            <a
              href="mailto:seniorcare691@gmail.com"
              className="text-white hover:text-[#3bb8f0] underline transition-colors text-base"
            >
              seniorcare691@gmail.com
            </a>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-base">FAX:</span>
            <span className="text-base">0112361084</span>
          </div>
        </div>

        {/* ── COL 3: Icone social verticali ── */}
        <div className="flex flex-col items-center gap-3">
          <a
            href="https://www.instagram.com/seniorcare691?igsh=MWNiN3h1aWRreXhpbA=="
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-75 transition-opacity"
          >
            <img src="/instagram.png" alt="Instagram" className="w-12 h-12 object-contain" />
          </a>
          <a
            href="https://wa.me/3245686586?text=Buongiorno%20vorrei%20informazioni."
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-75 transition-opacity"
          >
            <img src="/whatsapp.png" alt="WhatsApp" className="w-12 h-12 object-contain" />
          </a>
        </div>

        {/* ── COL 4: Privacy + Termini — navigano alle pagine dedicate ── */}
        <div className="flex flex-col items-end gap-2">
          <button
            onClick={() => navigate("/privacy-policy")}
            className="text-white text-sm font-bold hover:text-[#3bb8f0] transition-colors whitespace-nowrap"
          >
            PRIVACY &amp; POLICY
          </button>
          <button
            onClick={() => navigate("/termini-condizioni")}
            className="text-white text-sm font-bold hover:text-[#3bb8f0] transition-colors whitespace-nowrap"
          >
            TERMINI &amp; CONDIZIONI
          </button>
        </div>

      </div>

      {/* Copyright */}
      <div className="text-center text-gray-500 text-xs mt-6 border-t border-gray-800 pt-4">
        © 2026 Senior Care — Tutti i diritti riservati
      </div>

    </footer>
  );
}

export default Footer;
