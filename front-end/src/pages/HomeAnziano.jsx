// ============================================================
// HomeAnziano.jsx — Home page dell'utente anziano
// Struttura: Navbar → Banner titolo → Galleria automatica → Card "Come funziona" → Footer
// ============================================================

// useState = gestisce stati locali del componente (nome utente, indice galleria)
// useEffect = esegue codice "effetti collaterali" (caricamento dati, timer) dopo il render
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";       // navbar specifica per l'utente anziano (con ricerca)
import Footer from "../components/Footer";       // footer condiviso con tutte le pagine
import { getUser } from "../api/authApi";        // API per recuperare i dati dell'utente loggato

// ─────────────────────────────────────────────────────────
// DATI GALLERIA — definiti fuori dal componente perché non cambiano mai
// Sono oggetti statici: non dipendono dallo stato o dalle props
// Tenerli fuori evita di ricreare l'array ad ogni render (ottimizzazione)
// ─────────────────────────────────────────────────────────
const immaginiGalleria = [
  { src: "/artigiano.png", alt: "Artigiano", didascalia: "Artigiani professionisti al tuo servizio" },
  { src: "/badante.png",   alt: "Assistenza", didascalia: "Assistenza e cura personalizzata" },
  { src: "/medico.png",    alt: "Medico",     didascalia: "Supporto medico a domicilio" },
];

function HomeAnziano() {

  // nomeUtente: nome dell'utente loggato, passato alla Navbar per il saluto
  const [nomeUtente, setNomeUtente] = useState("");

  // indiceGalleria: tiene traccia di quale immagine è visibile (0, 1 o 2)
  const [indiceGalleria, setIndiceGalleria] = useState(0);

  // ─────────────────────────────────────────────────────────
  // EFFETTO: si esegue una sola volta al montaggio del componente ([] vuoto come dipendenze)
  // Fa due cose:
  //   1. Carica il nome dell'utente loggato tramite API
  //   2. Avvia il timer per lo scorrimento automatico della galleria
  // La funzione di cleanup (return) ferma il timer quando il componente si smonta
  // (es. l'utente naviga verso un'altra pagina) — evita memory leak
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    const caricaUtente = async () => {
      try {
        const dati = await getUser();           // GET /api/Utente/GetUser
        setNomeUtente(dati?.nome || "");        // optional chaining: se dati è null non crasha
      } catch (err) {
        console.error("Errore:", err);          // logghiamo l'errore ma non blocchiamo la pagina
      }
    };
    caricaUtente();

    // setInterval esegue la callback ogni 4000ms (4 secondi)
    // (i + 1) % length fa tornare a 0 dopo l'ultima immagine (scorrimento ciclico)
    const intervallo = setInterval(() => {
      setIndiceGalleria((i) => (i + 1) % immaginiGalleria.length);
    }, 4000);

    return () => clearInterval(intervallo); // cleanup: ferma il timer allo smontaggio
  }, []); // dipendenze vuote = esegui solo al primo render

  return (
    // min-h-screen = almeno tutta l'altezza della finestra
    // flex flex-col = colonna: navbar → main → footer
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">

      {/* Navbar con saluto personalizzato — riceve il nome come prop */}
      <Navbar nomeUtente={nomeUtente} />

      {/* flex-1 = si espande per occupare tutto lo spazio tra navbar e footer */}
      <main className="flex-1 flex flex-col items-center">

        {/* ══ BANNER TITOLO ══ */}
        {/* w-full + flex justify-center = la strip è larga tutto lo schermo ma centra la card interna */}
        <div className="w-full mt-8 mb-6 flex justify-center px-4">
          {/* w-4/5 = occupa l'80% della larghezza disponibile */}
          {/* colore oliva scuro (#6b6b2a) — evoca natura e affidabilità */}
          {/* minHeight 100px = altezza minima garantita anche con testo breve */}
          <div
            className="w-4/5 flex items-center justify-center py-10 rounded-sm"
            style={{ backgroundColor: "#6b6b2a", minHeight: "100px" }}
          >
            <h2 className="text-2xl font-semibold text-white text-center px-8">
              Trova il giusto supporto per te e i tuoi cari
            </h2>
          </div>
        </div>

        {/* ══ GALLERIA AUTOMATICA ══ */}
        {/* relative = necessario per posizionare in modo assoluto: didascalia, pallini e frecce */}
        {/* overflow-hidden = le frecce ai bordi non "escono" fuori dalla galleria */}
        <div className="relative w-4/5 rounded-sm shadow-xl overflow-hidden mb-8">

          {/* Contenitore immagine — sfondo nero per immagini con trasparenza/PNG */}
          <div className="w-full bg-black flex items-center justify-center" style={{ height: "420px" }}>
            {/* Mostriamo solo l'immagine corrispondente all'indice attuale */}
            {/* object-contain = l'immagine intera è visibile senza distorsioni */}
            <img
              src={immaginiGalleria[indiceGalleria].src}
              alt={immaginiGalleria[indiceGalleria].alt}
              className="w-full h-full object-contain"
            />
          </div>

          {/* Didascalia sovrapposta all'immagine in basso */}
          {/* bg-opacity-55 = semitrasparente per leggere la didascalia senza coprire troppo l'immagine */}
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-55 text-white text-center py-3 text-lg font-medium">
            {immaginiGalleria[indiceGalleria].didascalia}
          </div>

          {/* Pallini di navigazione — uno per ogni immagine della galleria */}
          {/* bottom-14 = sopra la didascalia (che è bottom-0 con py-3) */}
          <div className="absolute bottom-14 left-0 right-0 flex justify-center gap-3">
            {immaginiGalleria.map((_, i) => (
              // Il pallino attivo (i === indiceGalleria) è più grande e opaco
              // Gli altri sono semitrasparenti per indicare che non sono selezionati
              <button
                key={i}
                onClick={() => setIndiceGalleria(i)} // click diretto a un'immagine specifica
                className={`w-3 h-3 rounded-full transition-all ${
                  i === indiceGalleria ? "bg-white scale-125" : "bg-white opacity-50"
                }`}
              />
            ))}
          </div>

          {/* Freccia sinistra — torna all'immagine precedente */}
          {/* + immaginiGalleria.length prima del % evita indici negativi in JS */}
          {/* Es: (0 - 1 + 3) % 3 = 2 → torna all'ultima immagine */}
          <button
            onClick={() => setIndiceGalleria((indiceGalleria - 1 + immaginiGalleria.length) % immaginiGalleria.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-40 text-white text-3xl w-12 h-12 rounded-full flex items-center justify-center hover:bg-opacity-70 transition-all"
          >‹</button>

          {/* Freccia destra — va all'immagine successiva */}
          <button
            onClick={() => setIndiceGalleria((indiceGalleria + 1) % immaginiGalleria.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-40 text-white text-3xl w-12 h-12 rounded-full flex items-center justify-center hover:bg-opacity-70 transition-all"
          >›</button>

        </div>

        {/* ══ SEZIONE "COME FUNZIONA SENIOR CARE?" ══ */}
        {/* mb-16 = margine inferiore generoso per staccare le card dal footer */}
        <section className="w-4/5 mb-16">

          {/* Titolo sezione in giallo/ocra (#b8860b = dark goldenrod) */}
          <h2 className="text-center text-xl font-bold mb-8" style={{ color: "#b8860b" }}>
            COME FUNZIONA SENIOR CARE?
          </h2>

          {/* Griglia responsive: 1 colonna su mobile, 3 colonne su schermi md+ */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Card 1 — CONFRONTA */}
            {/* backgroundColor verde medio | border verde scuro per separare le card */}
            <div
              className="rounded-sm p-8 flex flex-col gap-4 shadow-md"
              style={{ backgroundColor: "#8fbc8f", border: "2px solid #4a7a4a" }}
            >
              <h3 className="text-2xl font-bold" style={{ color: "#b8860b" }}>1 CONFRONTA</h3>
              <p className="text-base leading-relaxed text-gray-800">
                Esplora i nostri servizi pensati per semplificare la vita degli
                anziani e delle loro famiglie. Trova quello più adatto alle tue esigenze.
              </p>
            </div>

            {/* Card 2 — SCEGLI */}
            <div
              className="rounded-sm p-8 flex flex-col gap-4 shadow-md"
              style={{ backgroundColor: "#8fbc8f", border: "2px solid #4a7a4a" }}
            >
              <h3 className="text-2xl font-bold text-center" style={{ color: "#b8860b" }}>2 SCEGLI</h3>
              <p className="text-base leading-relaxed text-gray-800 text-center">
                Scegli il servizio che ti serve e personalizzalo in base alle tue
                preferenze. Puoi facilmente selezionare ciò di cui hai bisogno in
                pochi clic.
              </p>
            </div>

            {/* Card 3 — CONTATTA */}
            <div
              className="rounded-sm p-8 flex flex-col gap-4 shadow-md"
              style={{ backgroundColor: "#8fbc8f", border: "2px solid #4a7a4a" }}
            >
              <h3 className="text-2xl font-bold text-center" style={{ color: "#b8860b" }}>3 CONTATTA</h3>
              <p className="text-base leading-relaxed text-gray-800 text-center">
                Richiedi subito il servizio! Compila il form o chiamaci, e il nostro
                team sarà pronto ad aiutarti ad ogni passo.
              </p>
            </div>

          </div>

        </section>

      </main>

      {/* Footer fisso in fondo alla pagina */}
      <Footer />

    </div>
  );
}

export default HomeAnziano;
