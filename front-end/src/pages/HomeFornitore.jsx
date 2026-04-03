// ============================================================
// HomeFornitore.jsx — Home page del fornitore di servizi
// Struttura identica a HomeAnziano ma con:
//   - NavbarFornitore (senza barra di ricerca)
//   - Titolo e card pensati per il fornitore
//   - Galleria stessa struttura ma didascalie diverse
// ============================================================

import { useState, useEffect } from "react";          // useState per gli stati, useEffect per caricare dati e galleria
import NavbarFornitore from "../components/NavbarFornitore"; // navbar senza ricerca specifica per il fornitore
import Footer from "../components/Footer";             // footer condiviso con le altre pagine
import { getFornitore } from "../api/authApi";         // API centralizzata — GET /api/Fornitore/DettaglioFornitore

// ─────────────────────────────────────────────────────────
// GALLERIA: array di immagini con sorgente, alt e didascalia
// Stessa struttura di HomeAnziano — scorrono automaticamente ogni 4 secondi
// Le immagini devono essere presenti in /public/
// ─────────────────────────────────────────────────────────
const immaginiGalleria = [
  { src: "/artigiano.png", alt: "Artigiano",   didascalia: "Metti in vetrina le tue competenze artigianali" },
  { src: "/badante.png",   alt: "Assistenza",  didascalia: "Offri assistenza e cura di qualità" },
  { src: "/medico.png",    alt: "Medico",      didascalia: "Supporta gli anziani con i tuoi servizi professionali" },
];

function HomeFornitore() {

  // nomeUtente: nome del fornitore mostrato nella navbar accanto a "ciao"
  const [nomeUtente, setNomeUtente] = useState("");

  // indiceGalleria: indice dell'immagine attualmente visibile (0, 1 o 2)
  const [indiceGalleria, setIndiceGalleria] = useState(0);

  // ─────────────────────────────────────────────────────────
  // EFFETTO: si esegue una sola volta al primo render ([] vuoto)
  // 1. Carica il nome del fornitore tramite getFornitore()
  // 2. Avvia lo scorrimento automatico della galleria ogni 4 secondi
  // Restituisce una funzione di cleanup che ferma l'intervallo allo smontaggio
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    // carica il nome del fornitore loggato
    const caricaFornitore = async () => {
      try {
        const dati = await getFornitore();      // GET /api/Fornitore/DettaglioFornitore
        setNomeUtente(dati?.nome || "");        // salva il nome o stringa vuota se assente
      } catch (err) {
        console.error("Errore caricamento fornitore:", err); // stampa l'errore senza far crashare l'app
      }
    };
    caricaFornitore(); // lancia il caricamento

    // avvia lo scorrimento automatico: ogni 4000ms passa all'immagine successiva
    // % immaginiGalleria.length fa ripartire da 0 dopo l'ultima immagine
    const intervallo = setInterval(() => {
      setIndiceGalleria((i) => (i + 1) % immaginiGalleria.length);
    }, 4000);

    return () => clearInterval(intervallo); // cleanup: ferma l'intervallo quando il componente si smonta
  }, []); // [] = esegui solo al primo render

  return (
    // min-h-screen = almeno alta quanto lo schermo | bg-[#f0f4e8] = sfondo verde pallido
    // flex flex-col = dispone navbar, main e footer in colonna
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">

      {/* Navbar senza barra di ricerca — passiamo il nome per il saluto */}
      <NavbarFornitore nomeUtente={nomeUtente} />

      {/* main: flex-1 = occupa tutto lo spazio tra navbar e footer */}
      {/* flex flex-col items-center = centra il contenuto orizzontalmente */}
      <main className="flex-1 flex flex-col items-center">

        {/* ══ BANNER TITOLO ══ */}
        {/* mt-8 = margine sopra | mb-6 = margine sotto | w-full = larghezza piena */}
        <div className="w-full mt-8 mb-6 flex justify-center px-4">
          {/* w-4/5 = occupa l'80% della larghezza | colore oliva scuro come in HomeAnziano */}
          {/* minHeight 100px = altezza minima del banner */}
          <div
            className="w-4/5 flex items-center justify-center py-10 rounded-sm"
            style={{ backgroundColor: "#6b6b2a", minHeight: "100px" }}
          >
            {/* titolo del banner — testo bianco centrato */}
            <h2 className="text-2xl font-semibold text-white text-center px-8">
              Gestisci i tuoi servizi e raggiungi nuovi clienti
            </h2>
          </div>
        </div>

        {/* ══ GALLERIA AUTOMATICA ══ */}
        {/* w-4/5 = 80% larghezza | rounded-sm = angoli leggermente arrotondati */}
        {/* shadow-xl = ombra pronunciata | overflow-hidden = le frecce non escono */}
        {/* mb-8 = spazio sotto la galleria prima delle card */}
        <div className="relative w-4/5 rounded-sm shadow-xl overflow-hidden mb-8">

          {/* contenitore immagine: sfondo nero per le immagini con trasparenza | altezza fissa 420px */}
          <div className="w-full bg-black flex items-center justify-center" style={{ height: "420px" }}>
            {/* immagine attuale — cambia in base a indiceGalleria */}
            {/* object-contain = mostra l'immagine intera senza tagliarla */}
            <img
              src={immaginiGalleria[indiceGalleria].src}
              alt={immaginiGalleria[indiceGalleria].alt}
              className="w-full h-full object-contain"
            />
          </div>

          {/* didascalia in basso con sfondo nero semitrasparente */}
          {/* absolute = si sovrappone all'immagine in basso */}
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-55 text-white text-center py-3 text-lg font-medium">
            {immaginiGalleria[indiceGalleria].didascalia}
          </div>

          {/* pallini di navigazione — uno per ogni immagine */}
          {/* absolute bottom-14 = sopra la didascalia | gap-3 = spazio tra pallini */}
          <div className="absolute bottom-14 left-0 right-0 flex justify-center gap-3">
            {immaginiGalleria.map((_, i) => (
              // onClick porta direttamente all'immagine i-esima
              // scale-125 e opacity piena = pallino attivo | opacity-50 = pallino inattivo
              <button
                key={i}
                onClick={() => setIndiceGalleria(i)}
                className={`w-3 h-3 rounded-full transition-all ${
                  i === indiceGalleria ? "bg-white scale-125" : "bg-white opacity-50"
                }`}
              />
            ))}
          </div>

          {/* freccia sinistra: torna all'immagine precedente */}
          {/* +immaginiGalleria.length evita indici negativi prima del modulo */}
          <button
            onClick={() => setIndiceGalleria((indiceGalleria - 1 + immaginiGalleria.length) % immaginiGalleria.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-40 text-white text-3xl w-12 h-12 rounded-full flex items-center justify-center hover:bg-opacity-70 transition-all"
          >‹</button>

          {/* freccia destra: va all'immagine successiva */}
          <button
            onClick={() => setIndiceGalleria((indiceGalleria + 1) % immaginiGalleria.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-40 text-white text-3xl w-12 h-12 rounded-full flex items-center justify-center hover:bg-opacity-70 transition-all"
          >›</button>

        </div>

        {/* ══ COME FUNZIONA PER IL FORNITORE? ══ */}
        {/* mb-16 = spazio generoso tra le card e il footer */}
        <section className="w-4/5 mb-16">

          {/* titolo sezione in giallo/ocra come in HomeAnziano */}
          <h2 className="text-center text-xl font-bold mb-8" style={{ color: "#b8860b" }}>
            COME FUNZIONA PER IL FORNITORE?
          </h2>

          {/* griglia a 3 colonne su desktop, 1 colonna su mobile */}
          {/* gap-6 = spazio tra le card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Card 1 — PUBBLICA */}
            {/* backgroundColor verde medio | border verde scuro | shadow-md = ombra */}
            <div
              className="rounded-sm p-8 flex flex-col gap-4 shadow-md"
              style={{ backgroundColor: "#8fbc8f", border: "2px solid #4a7a4a" }}
            >
              {/* numero e titolo in giallo/ocra */}
              <h3 className="text-2xl font-bold" style={{ color: "#b8860b" }}>1 PUBBLICA</h3>
              {/* descrizione in grigio scuro per leggibilità */}
              <p className="text-base leading-relaxed text-gray-800">
                Crea e pubblica i tuoi servizi professionali. Descrivi cosa offri,
                dove operi e qual è la tua tariffa. Raggiunge anziani e famiglie
                nella tua zona.
              </p>
            </div>

            {/* Card 2 — GESTISCI */}
            <div
              className="rounded-sm p-8 flex flex-col gap-4 shadow-md"
              style={{ backgroundColor: "#8fbc8f", border: "2px solid #4a7a4a" }}
            >
              <h3 className="text-2xl font-bold text-center" style={{ color: "#b8860b" }}>2 GESTISCI</h3>
              <p className="text-base leading-relaxed text-gray-800 text-center">
                Monitora le prenotazioni ricevute e tieni traccia dei tuoi appuntamenti.
                Aggiorna disponibilità e informazioni in pochi clic dal tuo profilo.
              </p>
            </div>

            {/* Card 3 — GUADAGNA */}
            <div
              className="rounded-sm p-8 flex flex-col gap-4 shadow-md"
              style={{ backgroundColor: "#8fbc8f", border: "2px solid #4a7a4a" }}
            >
              <h3 className="text-2xl font-bold text-center" style={{ color: "#b8860b" }}>3 GUADAGNA</h3>
              <p className="text-base leading-relaxed text-gray-800 text-center">
                Fatti trovare da chi ha bisogno dei tuoi servizi. Costruisci la tua
                reputazione e fai crescere la tua attività con Senior Care.
              </p>
            </div>

          </div>

        </section>

      </main>

      {/* Footer condiviso con le altre pagine */}
      <Footer />

    </div>
  );
}

export default HomeFornitore; // esporta il componente per usarlo nel router (App.jsx o routes)
