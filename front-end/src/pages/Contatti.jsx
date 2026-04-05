// ============================================================
// Contatti.jsx — Pagina Contatti
// Canali: Email, WhatsApp, Instagram, Fax, Telefono
// Stesso stile verde di Privacy e Termini
// ============================================================

// Componenti condivisi da tutta l'app
import NavbarAdattiva from "../components/NavbarAdattiva";
import Footer from "../components/Footer";

function Contatti() {
  return (
    // Wrapper principale — sfondo verde chiaro, layout a colonna verticale
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">

      {/* Navbar in cima, si adatta in base al ruolo dell'utente loggato */}
      <NavbarAdattiva />

      {/* flex-1 = occupa tutto lo spazio tra navbar e footer
          justify-center = centra orizzontalmente la card */}
      <main className="flex-1 flex justify-center px-8 py-16">

        {/* Card principale — max-w-3xl limita la larghezza per una buona leggibilità */}
        <div
          className="w-full max-w-3xl bg-white rounded-2xl shadow-lg"
          style={{ border: "1px solid #c8dfc8", padding: "3rem 5rem" }}
        >

          {/* ── TITOLO ── */}
          <h1
            className="text-3xl font-bold mb-4 text-center"
            style={{ color: "#3a6b3a" }} // verde scuro, colore primario del tema
          >
            📞 Contattaci
          </h1>

          {/* ── SOTTOTITOLO ── */}
          {/* mb-10 = margine inferiore ampio per separare il titolo dai canali */}
          <p className="text-center text-gray-600 text-lg mb-10">
            Siamo qui per aiutarti! Puoi contattarci facilmente tramite uno dei seguenti canali 👇
          </p>

          {/* ── LISTA DEI CANALI DI CONTATTO ── */}
          {/* flex flex-col gap-6 = ogni card canale è separata da 24px */}
          <div className="flex flex-col gap-6">

            {/* ── EMAIL ── */}
            {/* Ogni canale ha lo stesso layout: emoji | titolo + descrizione + link */}
            <div
              className="flex items-start gap-5 p-6 rounded-xl"
              style={{ backgroundColor: "#f0f4e8", border: "1px solid #c8dfc8" }}
            >
              <span className="text-3xl">📧</span>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold" style={{ color: "#5a7a5a" }}>Email</h2>
                <p className="text-gray-600">Per richieste generali o informazioni sui servizi:</p>
                {/* href="mailto:..." apre il client email predefinito del dispositivo */}
                <a
                  href="mailto:seniorcare691@gmail.com"
                  className="text-lg font-medium underline hover:text-[#3a6b3a] transition-colors"
                  style={{ color: "#5a7a5a" }}
                >
                  seniorcare691@gmail.com
                </a>
              </div>
            </div>

            {/* ── WHATSAPP ── */}
            <div
              className="flex items-start gap-5 p-6 rounded-xl"
              style={{ backgroundColor: "#f0f4e8", border: "1px solid #c8dfc8" }}
            >
              <span className="text-3xl">💬</span>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold" style={{ color: "#5a7a5a" }}>WhatsApp</h2>
                <p className="text-gray-600">Contattaci rapidamente per ricevere assistenza immediata:</p>
                {/* wa.me è l'URL ufficiale di WhatsApp per aprire una chat diretta
                    il parametro ?text= precompila il messaggio per l'utente (%20 = spazio URL-encoded)
                    target="_blank" = si apre in un nuovo tab
                    rel="noopener noreferrer" = sicurezza: impedisce alla pagina aperta di accedere
                    al contesto della pagina originale tramite window.opener */}
                <a
                  href="https://wa.me/3245686586?text=Buongiorno%20vorrei%20informazioni."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-medium underline hover:text-[#3a6b3a] transition-colors"
                  style={{ color: "#5a7a5a" }}
                >
                  Scrivici su WhatsApp
                </a>
                {/* Suggerimento del messaggio da usare — aiuta utenti meno esperti */}
                <p className="text-gray-500 text-sm italic">
                  Messaggio consigliato: "Buongiorno, vorrei ricevere informazioni sui servizi disponibili."
                </p>
              </div>
            </div>

            {/* ── INSTAGRAM ── */}
            <div
              className="flex items-start gap-5 p-6 rounded-xl"
              style={{ backgroundColor: "#f0f4e8", border: "1px solid #c8dfc8" }}
            >
              <span className="text-3xl">📸</span>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold" style={{ color: "#5a7a5a" }}>Instagram</h2>
                <p className="text-gray-600">Seguici e contattaci anche sui social:</p>
                {/* Link diretto al profilo Instagram — si apre in nuova scheda */}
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

            {/* ── FAX ── */}
            <div
              className="flex items-start gap-5 p-6 rounded-xl"
              style={{ backgroundColor: "#f0f4e8", border: "1px solid #c8dfc8" }}
            >
              <span className="text-3xl">📠</span>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold" style={{ color: "#5a7a5a" }}>Fax</h2>
                <p className="text-gray-600">Per comunicazioni ufficiali:</p>
                {/* Il fax non ha un protocollo link come mailto/tel, quindi usiamo solo uno span */}
                <span className="text-lg font-medium" style={{ color: "#5a7a5a" }}>
                  0112361084
                </span>
              </div>
            </div>

            {/* ── TELEFONO ── */}
            <div
              className="flex items-start gap-5 p-6 rounded-xl"
              style={{ backgroundColor: "#f0f4e8", border: "1px solid #c8dfc8" }}
            >
              <span className="text-3xl">📱</span>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold" style={{ color: "#5a7a5a" }}>Telefono</h2>
                <p className="text-gray-600">Parla direttamente con il nostro team:</p>
                {/* href="tel:..." su mobile avvia la chiamata direttamente, su desktop
                    apre l'app telefono predefinita se disponibile */}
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

          {/* ── BOX FINALE ── */}
          {/* mt-10 = margine superiore per separarlo dalla lista dei canali */}
          {/* Stesso stile del box missione in ChiSiamo.jsx per coerenza grafica */}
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

      {/* Footer in fondo alla pagina */}
      <Footer />

    </div>
  );
}

export default Contatti;
