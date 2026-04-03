// ============================================================
// NavbarAdattiva.jsx — Navbar intelligente per pagine condivise
// Usata in: ChiSiamo, Contatti (pagine visibili sia ad anziani
// che a fornitori)
//
// Legge "tipoUtente" dal sessionStorage (salvato al login):
//   - "fornitore" → mostra NavbarFornitore (senza ricerca)
//   - "anziano" o non loggato → mostra Navbar (con ricerca)
// ============================================================

import Navbar from "./Navbar";
import NavbarFornitore from "./NavbarFornitore";

function NavbarAdattiva() {
  // Legge il tipo utente salvato al login
  const tipoUtente = sessionStorage.getItem("tipoUtente");

  if (tipoUtente === "fornitore") {
    return <NavbarFornitore />;
  }

  // Default: navbar anziano (anche se non loggato, mostra la navbar pubblica)
  return <Navbar />;
}

export default NavbarAdattiva;
