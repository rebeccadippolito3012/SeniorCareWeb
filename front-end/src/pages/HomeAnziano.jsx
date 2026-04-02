// ============================================================
// HomeAnziano.jsx — card staccate dal footer con mb-16
// ============================================================

import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getUser } from "../api/authApi";

const immaginiGalleria = [
  { src: "/artigiano.png", alt: "Artigiano", didascalia: "Artigiani professionisti al tuo servizio" },
  { src: "/badante.png",   alt: "Assistenza", didascalia: "Assistenza e cura personalizzata" },
  { src: "/medico.png",    alt: "Medico",     didascalia: "Supporto medico a domicilio" },
];

function HomeAnziano() {
  const [nomeUtente, setNomeUtente] = useState("");
  const [indiceGalleria, setIndiceGalleria] = useState(0);

  useEffect(() => {
    const caricaUtente = async () => {
      try {
        const dati = await getUser();
        setNomeUtente(dati?.nome || "");
      } catch (err) {
        console.error("Errore:", err);
      }
    };
    caricaUtente();

    const intervallo = setInterval(() => {
      setIndiceGalleria((i) => (i + 1) % immaginiGalleria.length);
    }, 4000);
    return () => clearInterval(intervallo);
  }, []);

  return (
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">

      <Navbar nomeUtente={nomeUtente} />

      <main className="flex-1 flex flex-col items-center">

        {/* ══ TITOLO ══ */}
        <div className="w-full mt-8 mb-6 flex justify-center px-4">
          <div
            className="w-4/5 flex items-center justify-center py-10 rounded-sm"
            style={{ backgroundColor: "#6b6b2a", minHeight: "100px" }}
          >
            <h2 className="text-2xl font-semibold text-white text-center px-8">
              Trova il giusto supporto per te e i tuoi cari
            </h2>
          </div>
        </div>

        {/* ══ GALLERIA ══ */}
        <div className="relative w-4/5 rounded-sm shadow-xl overflow-hidden mb-8">

          <div className="w-full bg-black flex items-center justify-center" style={{ height: "420px" }}>
            <img
              src={immaginiGalleria[indiceGalleria].src}
              alt={immaginiGalleria[indiceGalleria].alt}
              className="w-full h-full object-contain"
            />
          </div>

          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-55 text-white text-center py-3 text-lg font-medium">
            {immaginiGalleria[indiceGalleria].didascalia}
          </div>

          <div className="absolute bottom-14 left-0 right-0 flex justify-center gap-3">
            {immaginiGalleria.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndiceGalleria(i)}
                className={`w-3 h-3 rounded-full transition-all ${
                  i === indiceGalleria ? "bg-white scale-125" : "bg-white opacity-50"
                }`}
              />
            ))}
          </div>

          <button
            onClick={() => setIndiceGalleria((indiceGalleria - 1 + immaginiGalleria.length) % immaginiGalleria.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-40 text-white text-3xl w-12 h-12 rounded-full flex items-center justify-center hover:bg-opacity-70 transition-all"
          >‹</button>
          <button
            onClick={() => setIndiceGalleria((indiceGalleria + 1) % immaginiGalleria.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-40 text-white text-3xl w-12 h-12 rounded-full flex items-center justify-center hover:bg-opacity-70 transition-all"
          >›</button>

        </div>

        {/* ══ COME FUNZIONA SENIOR CARE? ══ */}
        {/* mb-16 stacca le card dal footer */}
        <section className="w-4/5 mb-16">

          <h2 className="text-center text-xl font-bold mb-8" style={{ color: "#b8860b" }}>
            COME FUNZIONA SENIOR CARE?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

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

      <Footer />

    </div>
  );
}

export default HomeAnziano;
