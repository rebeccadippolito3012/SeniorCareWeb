// ============================================================
// TerminiCondizioni.jsx — Pagina Termini & Condizioni
// Pagina statica (nessuno stato, nessuna API) che mostra
// il regolamento della piattaforma Senior Care.
// ============================================================

// NavbarAdattiva = navbar che si adatta automaticamente al tipo di utente loggato
// (anziano, fornitore, o non loggato) senza bisogno di passare props
import NavbarAdattiva from "../components/NavbarAdattiva";
import Footer from "../components/Footer"; // Piè di pagina comune

function TerminiCondizioni() {
  // Questo componente è interamente statico:
  // non ha useState né useEffect perché non gestisce dati dinamici.
  return (
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">

      {/* Barra di navigazione adattiva (si adatta al ruolo dell'utente) */}
      <NavbarAdattiva />

      {/* Contenuto principale centrato */}
      <main className="flex-1 flex justify-center px-8 py-16">

        {/*
          Pannello bianco con bordo verde chiaro che contiene tutto il testo.
          max-w-3xl = larghezza massima per la leggibilità su schermi larghi.
        */}
        <div
          className="w-full max-w-3xl bg-white rounded-2xl shadow-lg"
          style={{ border: "1px solid #c8dfc8", padding: "3rem 5rem" }}
        >

          {/* Titolo principale — &amp; è l'entità HTML per il carattere "&" */}
          <h1
            className="text-3xl font-bold mb-10 text-center"
            style={{ color: "#3a6b3a" }}
          >
            📋 Termini &amp; Condizioni
          </h1>

          {/*
            Contenitore delle sezioni.
            flex-col + gap-8 = disposizione verticale con spazio uniforme tra le sezioni.
            leading-relaxed = interlinea ampia per facilitare la lettura.
          */}
          <div className="flex flex-col gap-8 text-gray-700 text-base leading-relaxed">

            {/* ── Sezione 1: Oggetto del servizio ── */}
            <section>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#5a7a5a" }}>
                1. Oggetto del servizio
              </h2>
              <p>
                Senior Care è una piattaforma che mette in contatto utenti con professionisti
                qualificati (es. idraulici, caregiver, infermieri, ecc.) per servizi a domicilio.
              </p>
            </section>

            {/* ── Sezione 2: Utilizzo ── */}
            <section>
              <h2 className="text-xl font-bold mb-3" style={{ color: "#5a7a5a" }}>
                2. Utilizzo della piattaforma
              </h2>
              <p className="mb-2">L'utente si impegna a:</p>
              {/*
                list-disc = punti elenco circolari.
                list-inside = i pallini sono dentro il padding del contenitore.
              */}
              <ul className="list-disc list-inside flex flex-col gap-1 pl-4">
                <li>Fornire informazioni veritiere</li>
                <li>Utilizzare il servizio in modo corretto</li>
                <li>Non utilizzare la piattaforma per scopi illeciti</li>
              </ul>
            </section>

            {/* ── Sezione 3: Ruolo della piattaforma ── */}
            <section>
              <h2 className="text-xl font-bold mb-3" style={{ color: "#5a7a5a" }}>
                3. Ruolo della piattaforma
              </h2>
              <p className="mb-2">Senior Care:</p>
              <ul className="list-disc list-inside flex flex-col gap-1 pl-4">
                {/* <strong>NON</strong> mette "NON" in grassetto per enfasi visiva */}
                <li><strong>NON</strong> fornisce direttamente i servizi</li>
                <li><strong>NON</strong> è responsabile per l'operato dei professionisti</li>
                <li>Funge da intermediario tra utente e professionista</li>
              </ul>
            </section>

            {/* ── Sezione 4: Responsabilità ── */}
            <section>
              <h2 className="text-xl font-bold mb-3" style={{ color: "#5a7a5a" }}>
                4. Responsabilità
              </h2>
              <p className="mb-2">La piattaforma non è responsabile per:</p>
              <ul className="list-disc list-inside flex flex-col gap-1 pl-4">
                <li>Qualità dei servizi offerti dai professionisti</li>
                <li>Eventuali danni derivanti dall'utilizzo dei servizi</li>
                <li>Accordi economici tra utente e professionista</li>
              </ul>
            </section>

            {/* ── Sezione 5: Pagamenti ── */}
            <section>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#5a7a5a" }}>
                5. Pagamenti
              </h2>
              <p>
                Eventuali pagamenti avvengono direttamente tra utente e professionista,
                salvo diversa indicazione.
              </p>
            </section>

            {/* ── Sezione 6: Interruzione del servizio ── */}
            <section>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#5a7a5a" }}>
                6. Interruzione del servizio
              </h2>
              <p>
                La piattaforma si riserva il diritto di sospendere o modificare il servizio
                in qualsiasi momento.
              </p>
            </section>

            {/* ── Sezione 7: Proprietà intellettuale ── */}
            <section>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#5a7a5a" }}>
                7. Proprietà intellettuale
              </h2>
              <p>
                Tutti i contenuti del sito sono di proprietà di Senior Care e non possono
                essere copiati senza autorizzazione.
              </p>
            </section>

            {/* ── Sezione 8: Legge applicabile ── */}
            <section>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#5a7a5a" }}>
                8. Legge applicabile
              </h2>
              <p>
                Il presente accordo è regolato dalla legge italiana.
              </p>
            </section>

            {/* ── Sezione 9: Contatti ── */}
            <section>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#5a7a5a" }}>
                9. Contatti
              </h2>
              <p>
                Per qualsiasi informazione:{" "}
                {/*
                  {" "} inserisce uno spazio prima del link (necessario in JSX
                  perché gli spazi bianchi tra tag non vengono renderizzati).
                  href="mailto:..." apre il client email del dispositivo al click.
                */}
                <a
                  href="mailto:seniorcare691@gmail.com"
                  className="underline hover:text-[#3a6b3a] transition-colors"
                  style={{ color: "#5a7a5a" }}
                >
                  📧 seniorcare691@gmail.com
                </a>
              </p>
            </section>

          </div>
        </div>
      </main>

      {/* Piè di pagina comune */}
      <Footer />

    </div>
  );
}

export default TerminiCondizioni;
