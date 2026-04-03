// ============================================================
// Contatti.jsx — Pagina Contatti
// Canali: Email, WhatsApp, Instagram, Fax, Telefono
// Stesso stile verde di Privacy e Termini
// ============================================================

import NavbarAdattiva from "../components/NavbarAdattiva";
import Footer from "../components/Footer";

function Contatti() {
  return (
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">

      <NavbarAdattiva />

      <main className="flex-1 flex justify-center px-8 py-16">
        <div
          className="w-full max-w-3xl bg-white rounded-2xl shadow-lg"
          style={{ border: "1px solid #c8dfc8", padding: "3rem 5rem" }}
        >

          {/* Titolo */}
          <h1
            className="text-3xl font-bold mb-4 text-center"
            style={{ color: "#3a6b3a" }}
          >
            📞 Contattaci
          </h1>

          {/* Sottotitolo */}
          <p className="text-center text-gray-600 text-lg mb-10">
            Siamo qui per aiutarti! Puoi contattarci facilmente tramite uno dei seguenti canali 👇
          </p>

          {/* Canali di contatto */}
          <div className="flex flex-col gap-6">

            {/* Email */}
            <div
              className="flex items-start gap-5 p-6 rounded-xl"
              style={{ backgroundColor: "#f0f4e8", border: "1px solid #c8dfc8" }}
            >
              <span className="text-3xl">📧</span>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold" style={{ color: "#5a7a5a" }}>Email</h2>
                <p className="text-gray-600">Per richieste generali o informazioni sui servizi:</p>
                <a
                  href="mailto:seniorcare691@gmail.com"
                  className="text-lg font-medium underline hover:text-[#3a6b3a] transition-colors"
                  style={{ color: "#5a7a5a" }}
                >
                  seniorcare691@gmail.com
                </a>
              </div>
            </div>

            {/* WhatsApp */}
            <div
              className="flex items-start gap-5 p-6 rounded-xl"
              style={{ backgroundColor: "#f0f4e8", border: "1px solid #c8dfc8" }}
            >
              <span className="text-3xl">💬</span>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold" style={{ color: "#5a7a5a" }}>WhatsApp</h2>
                <p className="text-gray-600">Contattaci rapidamente per ricevere assistenza immediata:</p>
                <a
                  href="https://wa.me/3245686586?text=Buongiorno%20vorrei%20informazioni."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-medium underline hover:text-[#3a6b3a] transition-colors"
                  style={{ color: "#5a7a5a" }}
                >
                  Scrivici su WhatsApp
                </a>
                <p className="text-gray-500 text-sm italic">
                  Messaggio consigliato: "Buongiorno, vorrei ricevere informazioni sui servizi disponibili."
                </p>
              </div>
            </div>

            {/* Instagram */}
            <div
              className="flex items-start gap-5 p-6 rounded-xl"
              style={{ backgroundColor: "#f0f4e8", border: "1px solid #c8dfc8" }}
            >
              <span className="text-3xl">📸</span>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold" style={{ color: "#5a7a5a" }}>Instagram</h2>
                <p className="text-gray-600">Seguici e contattaci anche sui social:</p>
                <a
                  href="https://www.instagram.com/seniorcare691?igsh=MWNiN3h1aWRreXhpbA=="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-medium underline hover:text-[#3a6b3a] transition-colors"
                  style={{ color: "#5a7a5a" }}
                >
                  @seniorcare691
                </a>
              </div>
            </div>

            {/* Fax */}
            <div
              className="flex items-start gap-5 p-6 rounded-xl"
              style={{ backgroundColor: "#f0f4e8", border: "1px solid #c8dfc8" }}
            >
              <span className="text-3xl">📠</span>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold" style={{ color: "#5a7a5a" }}>Fax</h2>
                <p className="text-gray-600">Per comunicazioni ufficiali:</p>
                <span className="text-lg font-medium" style={{ color: "#5a7a5a" }}>
                  0112361084
                </span>
              </div>
            </div>

            {/* Telefono */}
            <div
              className="flex items-start gap-5 p-6 rounded-xl"
              style={{ backgroundColor: "#f0f4e8", border: "1px solid #c8dfc8" }}
            >
              <span className="text-3xl">📱</span>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold" style={{ color: "#5a7a5a" }}>Telefono</h2>
                <p className="text-gray-600">Parla direttamente con il nostro team:</p>
                <a
                  href="tel:1234567890"
                  className="text-lg font-medium underline hover:text-[#3a6b3a] transition-colors"
                  style={{ color: "#5a7a5a" }}
                >
                  1234567890
                </a>
              </div>
            </div>

          </div>

          {/* Box finale missione */}
          <div
            className="mt-10 rounded-xl px-8 py-6 text-center"
            style={{ backgroundColor: "#d4ecd4", border: "2px solid #7ab87a" }}
          >
            <p className="text-xl font-bold mb-2" style={{ color: "#3a6b3a" }}>
              💙 Siamo sempre al tuo fianco
            </p>
            <p className="text-gray-700 text-base leading-relaxed">
              Il nostro team è disponibile per aiutarti a trovare il servizio più adatto
              alle tue esigenze, in modo semplice, veloce e sicuro.
            </p>
          </div>

        </div>
      </main>

      <Footer />

    </div>
  );
}

export default Contatti;
