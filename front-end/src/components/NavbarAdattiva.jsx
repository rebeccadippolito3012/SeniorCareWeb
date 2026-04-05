// ============================================================
// NavbarAdattiva.jsx — Navbar "intelligente" per pagine condivise
//
// Usata nelle pagine visibili sia agli anziani che ai fornitori,
// come "Chi siamo" e "Contatti".
//
// Legge il valore "tipoUtente" dal sessionStorage (salvato al login)
// e in base ad esso decide quale Navbar mostrare:
//   - "fornitore" → NavbarFornitore (senza barra di ricerca)
//   - "anziano" o utente non loggato → Navbar standard (con barra di ricerca)
//
// In questo modo le pagine condivise non devono sapere chi le sta
// visitando: ci pensa NavbarAdattiva a scegliere il componente giusto.
// ============================================================

// Navbar: barra di navigazione per gli utenti anziani (con ricerca)
import Navbar from "./Navbar";

// NavbarFornitore: barra di navigazione per i fornitori di servizi (senza ricerca)
import NavbarFornitore from "./NavbarFornitore";

function NavbarAdattiva() {
  // Legge dal sessionStorage il tipo di utente salvato al momento del login.
  // sessionStorage è uno storage temporaneo del browser: i dati durano solo
  // finché la scheda è aperta e vengono cancellati alla chiusura.
  const tipoUtente = sessionStorage.getItem("tipoUtente");

  // Se l'utente loggato è un fornitore, mostra la navbar dedicata ai fornitori
  if (tipoUtente === "fornitore") {
    return <NavbarFornitore />;
  }

  // In tutti gli altri casi (anziano loggato o utente non loggato)
  // mostra la navbar standard con la barra di ricerca
  return <Navbar />;
}

export default NavbarAdattiva;
