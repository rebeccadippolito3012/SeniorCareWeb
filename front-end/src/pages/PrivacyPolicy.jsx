// ============================================================
// PrivacyPolicy.jsx — Pagina Privacy & Policy
// Struttura: NavbarAdattiva → card con sezioni GDPR → Footer
// Stesso stile verde di Contatti e Termini
// ============================================================

// NavbarAdattiva si adatta al tipo di utente loggato (anziano, fornitore o ospite)
import NavbarAdattiva from "../components/NavbarAdattiva";
import Footer from "../components/Footer";

function PrivacyPolicy() {
  return (
    // Layout a colonna: navbar → main → footer
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">

      <NavbarAdattiva />

      {/* flex-1 = il main occupa tutto lo spazio disponibile tra navbar e footer */}
      {/* justify-center = centra orizzontalmente la card */}
      <main className="flex-1 flex justify-center px-8 py-16">

        {/* Card principale — stile identico a Contatti.jsx per coerenza visiva */}
        {/* max-w-3xl = larghezza massima per una leggibilità ottimale del testo lungo */}
        <div
          className="w-full max-w-3xl bg-white rounded-2xl shadow-lg"
          style={{ border: "1px solid #c8dfc8", padding: "3rem 5rem" }}
        >

          {/* Titolo pagina con emoji decorativa */}
          <h1
            className="text-3xl font-bold mb-10 text-center"
            style={{ color: "#3a6b3a" }} // verde scuro — colore primario del tema
          >
            🔐 Privacy Policy
          </h1>

          {/* Contenitore sezioni — gap-8 separa ogni articolo della policy e leading relax migliora la leggibilità */}
          <div className="flex flex-col gap-8 text-gray-700 text-base leading-relaxed">

            {/* ── 1. INTRODUZIONE ── */}
            {/* Ogni sezione è un <section> semantico con titolo h2 e paragrafo */}
            <section>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#5a7a5a" }}>
                1. Introduzione
              </h2>
              <p>
                La presente Privacy Policy descrive le modalità di gestione dei dati personali
                degli utenti che utilizzano la piattaforma Senior Care. L'obiettivo è garantire
                la protezione dei dati personali e la trasparenza nel loro utilizzo, in conformità
                al Regolamento (UE) 2016/679 (GDPR).
              </p>
            </section>

            {/* ── 2. TITOLARE DEL TRATTAMENTO ── */}
            <section>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#5a7a5a" }}>
                2. Titolare del trattamento
              </h2>
              <p>
                Il titolare del trattamento dei dati è: <strong>Senior Care</strong>
                <br />
                {/* {" "} inserisce uno spazio esplicito tra il testo e il link
                    (in JSX il whitespace inline viene collassato) */}
                Email:{" "}
                <a
                  href="mailto:seniorcare691@gmail.com"
                  className="underline hover:text-[#3a6b3a] transition-colors"
                  style={{ color: "#5a7a5a" }}
                >
                  seniorcare691@gmail.com
                </a>
              </p>
            </section>

            {/* ── 3. TIPOLOGIE DI DATI RACCOLTI ── */}
            {/* Sezione con lista puntata — list-disc = pallini | list-inside = pallini dentro il padding */}
            <section>
              <h2 className="text-xl font-bold mb-3" style={{ color: "#5a7a5a" }}>
                3. Tipologie di dati raccolti
              </h2>
              <p className="mb-2">La piattaforma può raccogliere:</p>
              <ul className="list-disc list-inside flex flex-col gap-1 pl-4">
                <li>Dati identificativi (nome, cognome)</li>
                <li>Dati di contatto (email, numero di telefono)</li>
                <li>Dati relativi alle richieste di servizi</li>
                <li>Dati di navigazione (cookie, IP)</li>
              </ul>
            </section>

            {/* ── 4. FINALITÀ DEL TRATTAMENTO ── */}
            <section>
              <h2 className="text-xl font-bold mb-3" style={{ color: "#5a7a5a" }}>
                4. Finalità del trattamento
              </h2>
              <p className="mb-2">I dati vengono utilizzati per:</p>
              <ul className="list-disc list-inside flex flex-col gap-1 pl-4">
                <li>Fornire i servizi richiesti</li>
                <li>Mettere in contatto utenti e professionisti</li>
                <li>Migliorare l'esperienza utente</li>
                <li>Rispondere alle richieste di assistenza</li>
              </ul>
            </section>

            {/* ── 5. MODALITÀ DI TRATTAMENTO ── */}
            <section>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#5a7a5a" }}>
                5. Modalità di trattamento
              </h2>
              <p>
                I dati sono trattati in modo sicuro e protetto, sia in formato digitale che
                cartaceo, adottando misure adeguate per prevenire accessi non autorizzati.
              </p>
            </section>

            {/* ── 6. CONSERVAZIONE DEI DATI ── */}
            <section>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#5a7a5a" }}>
                6. Conservazione dei dati
              </h2>
              <p>
                I dati saranno conservati per il tempo necessario a fornire il servizio e
                nel rispetto degli obblighi di legge.
              </p>
            </section>

            {/* ── 7. DIRITTI DELL'UTENTE ── */}
            {/* Sezione con lista + link email per esercitare i diritti GDPR */}
            <section>
              <h2 className="text-xl font-bold mb-3" style={{ color: "#5a7a5a" }}>
                7. Diritti dell'utente
              </h2>
              <p className="mb-2">L'utente ha diritto di:</p>
              <ul className="list-disc list-inside flex flex-col gap-1 pl-4">
                <li>Accedere ai propri dati</li>
                <li>Richiederne la modifica o cancellazione</li>
                <li>Opporsi al trattamento</li>
                <li>Richiedere la portabilità dei dati</li>
              </ul>
              {/* mt-3 = spazio tra la lista e il paragrafo del contatto */}
              <p className="mt-3">
                Per esercitare questi diritti:{" "}
                <a
                  href="mailto:seniorcare691@gmail.com"
                  className="underline hover:text-[#3a6b3a] transition-colors"
                  style={{ color: "#5a7a5a" }}
                >
                  seniorcare691@gmail.com
                </a>
              </p>
            </section>

            {/* ── 8. COOKIE ── */}
            <section>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#5a7a5a" }}>
                8. Cookie
              </h2>
              <p>
                Il sito può utilizzare cookie tecnici e di analisi per migliorare la navigazione.
              </p>
            </section>

            {/* ── 9. MODIFICHE ALLA POLICY ── */}
            <section>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#5a7a5a" }}>
                9. Modifiche alla policy
              </h2>
              <p>
                La presente informativa può essere aggiornata in qualsiasi momento.
              </p>
            </section>

          </div>
        </div>
      </main>

      <Footer />

    </div>
  );
}

export default PrivacyPolicy;
