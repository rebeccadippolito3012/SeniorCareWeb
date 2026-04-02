// ============================================================
// ProfiloBase.jsx — Componente riutilizzabile per il profilo
// Usato da ProfiloAnziano e ProfiloFornitore
// Titolo fisso "Il mio profilo" con omino SVG neutro uguale alla Navbar
// Props:
//   - utente: oggetto con tutti i dati
//   - form: stato campi modificabili
//   - setForm: setter del form
//   - onSalva: funzione chiamata al click Salva
//   - onAnnulla: funzione chiamata al click Annulla
//   - modificaAttiva: bool
//   - setModificaAttiva: setter
//   - messaggio: stringa successo
//   - errore: stringa errore
//   - caricamento: bool
//   - campiExtra: array di { label, chiave } — campi aggiuntivi solo lettura
// ============================================================

function ProfiloBase({
  utente,            // oggetto con tutti i dati dell'utente
  form,              // stato dei campi modificabili
  setForm,           // aggiorna i campi modificabili
  onSalva,           // chiamata quando si preme Salva
  onAnnulla,         // chiamata quando si preme Annulla
  modificaAttiva,    // true = mostra gli input, false = mostra i valori
  setModificaAttiva, // attiva/disattiva la modalità modifica
  messaggio,         // messaggio di successo dopo il salvataggio
  errore,            // messaggio di errore
  caricamento,       // true mentre i dati arrivano dall'API
  campiExtra = [],   // campi aggiuntivi solo lettura (es. partitaIva)
}) {
  return (
    // Contenitore principale bianco con bordo verde e ombra
    <div
      className="w-full bg-white rounded-2xl shadow-lg"
      style={{
        maxWidth: "700px",           // larghezza massima del box
        border: "1px solid #c8dfc8", // bordo verde chiaro
        padding: "3rem 5rem",        // padding generoso per non appicciccare le scritte
        boxSizing: "border-box",     // il padding è incluso nella larghezza
      }}
    >

      {/* ── TITOLO con omino SVG neutro uguale alla Navbar ── */}
      <div className="flex items-center justify-center gap-3 mb-10">

        {/* Omino SVG neutro — stessa icona della Navbar */}
        {/* Cerchio grigio chiaro come sfondo */}
        <div
          className="rounded-full flex items-center justify-center flex-shrink-0"
          style={{ width: "48px", height: "48px", backgroundColor: "#d1d5db" }}
        >
          {/* SVG con testa rotonda + busto semicircolare simmetrico */}
          {/* Nessun dettaglio di genere: no capelli, no spalle marcate */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 32 32"
            width="30"
            height="30"
            fill="none"
          >
            {/* Testa — cerchio perfetto centrato */}
            <circle cx="16" cy="11" r="5" fill="#6b7280" />
            {/* Busto — semicerchio simmetrico senza spalle o fianchi */}
            <path
              d="M6 28 C6 21 10 18 16 18 C22 18 26 21 26 28"
              fill="#6b7280"
            />
          </svg>
        </div>

        {/* Titolo fisso "Il mio profilo" — uguale per anziano e fornitore */}
        <h1
          className="text-3xl font-bold"
          style={{ color: "#3a6b3a" }} // verde scuro
        >
          Il mio profilo
        </h1>

      </div>

      {/* ── SPINNER DI CARICAMENTO — visibile finché i dati non arrivano ── */}
      {caricamento && (
        <p className="text-center text-gray-500 text-lg">Caricamento in corso...</p>
      )}

      {/* ── MESSAGGIO DI ERRORE al caricamento — solo se non siamo in modifica ── */}
      {errore && !caricamento && !modificaAttiva && (
        <p className="text-center text-red-500 text-base">{errore}</p>
      )}

      {/* ── CORPO — visibile solo se i dati sono arrivati ── */}
      {utente && !caricamento && (
        // flex-col con gap ampio tra i blocchi
        <div className="flex flex-col gap-8">

          {/* ── BLOCCO 1: Dati NON modificabili ── */}
          <div
            className="rounded-xl flex flex-col gap-4"
            style={{
              backgroundColor: "#f0f4e8",  // sfondo verde pallido
              border: "1px solid #c8dfc8", // bordo verde chiaro
              padding: "1.5rem 2rem",      // padding interno generoso
            }}
          >
            {/* Titoletto della sezione */}
            <h2
              className="text-base font-bold"
              style={{ color: "#5a7a5a", marginBottom: "0.5rem" }}
            >
              Dati personali
            </h2>

            {/*
              Costruiamo l'array dei campi fissi comuni a tutti,
              poi appendiamo i campiExtra (specifici per il fornitore)
              e li mappiamo in righe label → valore
            */}
            {[
              { label: "Codice fiscale",  valore: utente.codiceFiscale },
              { label: "Nome",            valore: utente.nome },
              { label: "Cognome",         valore: utente.cognome },
              // split("T")[0] prende solo la data senza l'orario ISO
              { label: "Data di nascita", valore: utente.dataNascita?.split("T")[0] },
              { label: "Genere",          valore: utente.genere },
              { label: "Email",           valore: utente.email },
              // campiExtra: array di { label, chiave } passato come prop
              // String() converte booleani (es. abbonamento: true) in testo leggibile
              ...campiExtra.map(({ label, chiave }) => ({
                label,
                valore: utente[chiave] !== undefined ? String(utente[chiave]) : "—",
              })),
            ].map(({ label, valore }) => (
              // Riga: etichetta a sinistra, valore a destra
              <div
                key={label}
                className="flex justify-between items-center"
                style={{ borderBottom: "1px solid #d1d5db", paddingBottom: "0.6rem" }}
              >
                {/* Etichetta del campo */}
                <span className="text-gray-500 text-sm font-medium">{label}</span>
                {/* Valore del campo — max 55% larghezza, va a capo se troppo lungo */}
                <span
                  className="text-gray-800 text-sm font-semibold text-right"
                  style={{ maxWidth: "55%", wordBreak: "break-word" }}
                >
                  {valore || "—"} {/* mostra "—" se il valore è vuoto o null */}
                </span>
              </div>
            ))}
          </div>

          {/* ── BLOCCO 2: Dati MODIFICABILI ── */}
          <div
            className="rounded-xl flex flex-col gap-5"
            style={{
              backgroundColor: "#f0f4e8",
              border: "1px solid #c8dfc8",
              padding: "1.5rem 2rem",
            }}
          >
            <h2
              className="text-base font-bold"
              style={{ color: "#5a7a5a", marginBottom: "0.5rem" }}
            >
              Dati modificabili
            </h2>

            {/* ── CAMPO: Indirizzo ── */}
            <div className="flex flex-col gap-2">
              <label className="text-gray-500 text-sm font-medium">Indirizzo</label>
              {/* Se siamo in modifica mostriamo l'input, altrimenti il testo */}
              {modificaAttiva ? (
                <input
                  type="text"
                  value={form.indirizzo}
                  // aggiorna solo il campo indirizzo nello stato form
                  onChange={(e) => setForm({ ...form, indirizzo: e.target.value })}
                  className="border-2 border-[#7ab87a] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3a6b3a] bg-white w-full"
                />
              ) : (
                <span className="text-gray-800 text-sm font-semibold">
                  {utente.indirizzo || "—"}
                </span>
              )}
            </div>

            {/* ── CAMPO: Città di residenza ── */}
            <div className="flex flex-col gap-2">
              <label className="text-gray-500 text-sm font-medium">Città di residenza</label>
              {modificaAttiva ? (
                <input
                  type="text"
                  value={form.cittaResidenza}
                  onChange={(e) => setForm({ ...form, cittaResidenza: e.target.value })}
                  className="border-2 border-[#7ab87a] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3a6b3a] bg-white w-full"
                />
              ) : (
                <span className="text-gray-800 text-sm font-semibold">
                  {utente.cittaResidenza || "—"}
                </span>
              )}
            </div>

            {/* ── CAMPO: Telefono ── */}
            <div className="flex flex-col gap-2">
              <label className="text-gray-500 text-sm font-medium">Telefono</label>
              {modificaAttiva ? (
                <input
                  type="tel" // tipo tel per tastiera numerica su mobile
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  className="border-2 border-[#7ab87a] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3a6b3a] bg-white w-full"
                />
              ) : (
                <span className="text-gray-800 text-sm font-semibold">
                  {utente.telefono || "—"}
                </span>
              )}
            </div>

          </div>

          {/* ── MESSAGGIO DI SUCCESSO dopo il salvataggio ── */}
          {messaggio && (
            <p className="text-center text-green-600 font-medium">{messaggio}</p>
          )}

          {/* ── MESSAGGIO DI ERRORE durante la modifica ── */}
          {errore && modificaAttiva && (
            <p className="text-center text-red-500 font-medium">{errore}</p>
          )}

          {/* ── BOTTONI ── */}
          <div className="flex justify-center gap-4 mt-2">

            {/* Se NON siamo in modifica: bottone per attivare la modifica */}
            {!modificaAttiva ? (
              // Padding generoso: px-12 orizzontale, py-4 verticale
              <button
                onClick={() => setModificaAttiva(true)} // apre la modalità modifica
                className="font-bold text-base text-white rounded-full transition-all hover:opacity-90"
                style={{
                  backgroundColor: "#5a7a5a", // verde medio
                  padding: "1rem 3rem",        // padding ampio per bottone ben proporzionato
                }}
              >
                ✏️ Modifica profilo
              </button>
            ) : (
              // Se siamo in modifica: Salva e Annulla affiancati
              <>
                {/* Salva — chiama onSalva passata come prop dalla pagina */}
                <button
                  onClick={onSalva}
                  className="font-bold text-base text-white rounded-full transition-all hover:opacity-90"
                  style={{
                    backgroundColor: "#3a6b3a", // verde scuro
                    padding: "1rem 3rem",        // stesso padding del bottone modifica
                  }}
                >
                  💾 Salva
                </button>

                {/* Annulla — ripristina i valori originali e chiude la modifica */}
                <button
                  onClick={onAnnulla}
                  className="font-bold text-base rounded-full border-2 transition-all hover:bg-gray-100"
                  style={{
                    borderColor: "#5a7a5a", // bordo verde medio
                    color: "#5a7a5a",       // testo verde medio
                    padding: "1rem 3rem",   // stesso padding degli altri bottoni
                  }}
                >
                  ✖ Annulla
                </button>
              </>
            )}
          </div>

        </div>
      )}

    </div>
  );
}

export default ProfiloBase;
