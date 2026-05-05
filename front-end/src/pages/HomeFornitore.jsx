// ============================================================
// HomeFornitore.jsx — Home page del fornitore di servizi
// Struttura identica a HomeAnziano ma con:
//   - NavbarFornitore (senza barra di ricerca)
//   - Titolo e card pensati per il fornitore
//   - Galleria stessa struttura ma didascalie diverse
// ============================================================

// useState = gestisce stati locali (nome fornitore, indice galleria)
// useEffect = carica i dati al montaggio e avvia il timer della galleria
import { useState, useEffect } from "react";
import NavbarFornitore from "../components/NavbarFornitore"; // navbar senza ricerca, specifica per il fornitore
import Footer from "../components/Footer";                   // footer condiviso con le altre pagine
import { getFornitore } from "../api/authApi";               // GET /api/Fornitore/DettaglioFornitore

// ─────────────────────────────────────────────────────────
// DATI GALLERIA — definiti fuori dal componente perché non cambiano mai
// Stessa struttura di HomeAnziano, cambiano solo le didascalie
// (orientate al fornitore invece che all'anziano)
// ─────────────────────────────────────────────────────────
const immaginiGalleria = [
  { src: "/artigiano.png", alt: "Artigiano",   didascalia: "Metti in vetrina le tue competenze artigianali" },
  { src: "/badante.png",   alt: "Assistenza",  didascalia: "Offri assistenza e cura di qualità" },
  { src: "/medico.png",    alt: "Medico",      didascalia: "Supporta gli anziani con i tuoi servizi professionali" },
];

function HomeFornitore() {

  // nomeUtente: nome del fornitore loggato, passato alla navbar per il saluto
  const [nomeUtente, setNomeUtente] = useState("");

  // indiceGalleria: indice dell'immagine attualmente visibile nella galleria (0, 1 o 2)
  const [indiceGalleria, setIndiceGalleria] = useState(0);

  // ─────────────────────────────────────────────────────────
  // EFFETTO: si esegue una sola volta al montaggio ([] vuoto = nessuna dipendenza)
  // 1. Recupera i dati del fornitore loggato tramite API
  // 2. Avvia lo scorrimento automatico della galleria ogni 4 secondi
  // Il cleanup (return) ferma il timer quando il componente si smonta,
  // prevenendo memory leak e aggiornamenti di stato su componenti non montati
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    const caricaFornitore = async () => {
      try {
        const dati = await getFornitore();              // GET /api/Fornitore/DettaglioFornitore
        setNomeUtente(dati?.nome || "");                // optional chaining: sicuro anche se dati è null
      } catch (err) {
        console.error("Errore caricamento fornitore:", err); // logghiamo senza bloccare la pagina
      }
    };
    caricaFornitore();

    // setInterval chiama la callback ogni 4000ms
    // (i + 1) % length = scorrimento ciclico: dopo l'ultima immagine torna alla prima
    const intervallo = setInterval(() => {
      setIndiceGalleria((i) => (i + 1) % immaginiGalleria.length);
    }, 4000);

    return () => clearInterval(intervallo); // cleanup: ferma il timer allo smontaggio del componente
  }, []);

  return (
    // min-h-screen = almeno tutta l'altezza della finestra
    // flex flex-col = navbar → main → footer in colonna verticale
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">

      {/* Navbar senza ricerca — riceve il nome per il saluto personalizzato */}
      <NavbarFornitore nomeUtente={nomeUtente} />

      {/* flex-1 = si espande per riempire tutto lo spazio tra navbar e footer */}
      <main className="flex-1 flex flex-col items-center">

        {/* ══ BANNER TITOLO ══ */}
        <div className="w-full mt-8 mb-6 flex justify-center px-4">
          {/* w-4/5 = occupa l'80% della larghezza | colore oliva scuro come in HomeAnziano */}
          <div
            className="w-4/5 flex items-center justify-center py-10 rounded-sm"
            style={{ backgroundColor: "#6b6b2a", minHeight: "100px" }}
          >
            {/* Titolo orientato al fornitore, diverso da quello dell'anziano */}
            <h2 className="text-2xl font-semibold text-white text-center px-8">
              Gestisci i tuoi servizi e raggiungi nuovi clienti
            </h2>
          </div>
        </div>

        {/* ══ GALLERIA AUTOMATICA ══ */}
        {/* relative = necessario per posizionare in assoluto didascalia, pallini e frecce */}
        {/* overflow-hidden = le frecce ai bordi non escono visivamente dalla galleria */}
        <div className="relative w-4/5 rounded-sm shadow-xl overflow-hidden mb-8">

          {/* Sfondo nero: le immagini PNG con trasparenza non mostrano bordi bianchi */}
          <div className="w-full bg-black flex items-center justify-center" style={{ height: "420px" }}>
            {/* object-contain = l'immagine è mostrata intera senza distorsioni né tagli */}
            <img
              src={immaginiGalleria[indiceGalleria].src}
              alt={immaginiGalleria[indiceGalleria].alt}
              className="w-full h-full object-contain"
            />
          </div>

          {/* barra incollata in basso, larga quanto tutta l’immagine Didascalia sovrapposta — bg-opacity-55 = semitrasparente per non coprire troppo */}
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-55 text-white text-center py-3 text-lg font-medium">
            {immaginiGalleria[indiceGalleria].didascalia}
          </div>

          {/* Pallini di navigazione — uno per ogni immagine */}
          {/* bottom-14 = sopra la didascalia | gap-3 = spazio tra i pallini */}
          <div className="absolute bottom-14 left-0 right-0 flex justify-center gap-3">
            {immaginiGalleria.map((_, i) => (
              // scale-125 = pallino attivo leggermente più grande (feedback visivo)
              // opacity-50 = pallini inattivi semitrasparenti
              <button
                key={i}
                onClick={() => setIndiceGalleria(i)} // click diretto all'immagine i-esima
                className={`w-3 h-3 rounded-full transition-all ${
                  i === indiceGalleria ? "bg-white scale-125" : "bg-white opacity-50"
                }`}
              />
            ))}
          </div>

          {/* Freccia sinistra — vai all'immagine precedente */}
          {/* + immaginiGalleria.length prima del % evita indici negativi in JS */}
          {/* Es: (0 - 1 + 3) % 3 = 2 → salta all'ultima immagine */}
          <button
            onClick={() => setIndiceGalleria((indiceGalleria - 1 + immaginiGalleria.length) % immaginiGalleria.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-40 text-white text-3xl w-12 h-12 rounded-full flex items-center justify-center hover:bg-opacity-70 transition-all"
          >‹</button>

          {/* Freccia destra — vai all'immagine successiva */}
          <button
            onClick={() => setIndiceGalleria((indiceGalleria + 1) % immaginiGalleria.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-40 text-white text-3xl w-12 h-12 rounded-full flex items-center justify-center hover:bg-opacity-70 transition-all"
          >›</button>

        </div>

        {/* ══ SEZIONE "COME FUNZIONA PER IL FORNITORE?" ══ */}
        {/* mb-16 = spazio generoso tra le card e il footer */}
        <section className="w-4/5 mb-16">

          {/* Titolo sezione in giallo/ocra — stesso colore di HomeAnziano per coerenza */}
          <h2 className="text-center text-xl font-bold mb-8" style={{ color: "#b8860b" }}>
            COME FUNZIONA PER IL FORNITORE?
          </h2>

          {/* Griglia responsive: 1 colonna su mobile, 3 colonne su md+ */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Card 1 — PUBBLICA */}
            <div
              className="rounded-sm p-8 flex flex-col gap-4 shadow-md"
              style={{ backgroundColor: "#8fbc8f", border: "2px solid #4a7a4a" }}
            >
              <h3 className="text-2xl font-bold" style={{ color: "#b8860b" }}>1 PUBBLICA</h3>
              <p className="text-base leading-relaxed text-gray-800">
                Crea e pubblica i tuoi servizi professionali. Descrivi cosa offri,
                dove operi e qual è la tua tariffa. Raggiungi anziani e famiglie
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

export default HomeFornitore;
