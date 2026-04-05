// ============================================================
// ProfiloBase.jsx — Componente riutilizzabile per la pagina profilo
//
// Viene usato sia da ProfiloAnziano che da ProfiloFornitore,
// evitando la duplicazione del codice (principio DRY).
//
// Funzionalità:
//   - Mostra i dati non modificabili (nome, cognome, email, ecc.)
//   - Mostra i dati modificabili (indirizzo, città, telefono) con input
//   - Gestisce i tre stati: visualizzazione | modifica | caricamento
//   - Mostra messaggi di successo o errore dopo il salvataggio
//
// Props ricevute dall'esterno:
//   - utente: oggetto con tutti i dati dell'utente dal database
//   - form: oggetto con i campi che l'utente può modificare
//   - setForm: funzione per aggiornare i campi del form
//   - onSalva: funzione chiamata quando si preme il bottone "Salva"
//   - onAnnulla: funzione chiamata quando si preme "Annulla"
//   - modificaAttiva: booleano — true = modalità modifica attiva
//   - setModificaAttiva: funzione per attivare/disattivare la modifica
//   - messaggio: stringa con il messaggio di successo dopo il salvataggio
//   - errore: stringa con il messaggio di errore
//   - caricamento: booleano — true mentre i dati arrivano dall'API
//   - campiExtra: array di { label, chiave } — campi aggiuntivi solo lettura
//                (es. partitaIva per i fornitori)
// ============================================================

// Il componente riceve tutte le sue informazioni tramite props
// e non gestisce chiamate API direttamente: lo fa il componente padre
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
  campiExtra = [],   // default a array vuoto se non viene passata la prop
}) {
  return (
    // Contenitore principale: box bianco centrato con bordo verde e ombra
    // maxWidth 700px: larghezza massima per una buona leggibilità
    // boxSizing border-box: il padding è incluso nella larghezza (non la supera)
    <div
      className="w-full bg-white rounded-2xl shadow-lg"
      style={{
        maxWidth: "700px",
        border: "1px solid #c8dfc8", // bordo verde chiaro coerente con il tema
        padding: "3rem 5rem",        // padding generoso per non comprimere i contenuti
        boxSizing: "border-box",
      }}
    >

      {/* ── INTESTAZIONE: icona utente + titolo "Il mio profilo" ── */}
      {/* justify-center = centra orizzontalmente | mb-10 = spazio sotto il titolo */}
      <div className="flex items-center justify-center gap-3 mb-10">

        {/* Avatar: cerchio grigio con icona SVG neutra, identica a quella nella Navbar */}
        <div
          className="rounded-full flex items-center justify-center flex-shrink-0"
          style={{ width: "48px", height: "48px", backgroundColor: "#d1d5db" }}
        >
          {/* SVG icona utente neutra: nessun dettaglio di genere (no capelli, no spalle) */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 32 32"
            width="30"
            height="30"
            fill="none"
          >
            {/* Testa: cerchio perfetto centrato a (16, 11) con raggio 5 */}
            <circle cx="16" cy="11" r="5" fill="#6b7280" />
            {/* Busto: curva a Bézier cubica — simmetrica, senza spalle o fianchi marcati */}
            <path
              d="M6 28 C6 21 10 18 16 18 C22 18 26 21 26 28"
              fill="#6b7280"
            />
          </svg>
        </div>

        {/* Titolo della pagina: identico per anziani e fornitori */}
        <h1
          className="text-3xl font-bold"
          style={{ color: "#3a6b3a" }} // verde scuro del tema Senior Care
        >
          Il mio profilo
        </h1>

      </div>

      {/* ── SPINNER DI CARICAMENTO ── */}
      {/* Visibile solo mentre caricamento è true (dati non ancora arrivati dall'API) */}
      {caricamento && (
        <p className="text-center text-gray-500 text-lg">Caricamento in corso...</p>
      )}

      {/* ── MESSAGGIO DI ERRORE AL CARICAMENTO ── */}
      {/* Visibile solo se: c'è un errore E il caricamento è finito E NON siamo in modifica */}
      {/* (in modifica l'errore viene mostrato più in basso, vicino ai bottoni) */}
      {errore && !caricamento && !modificaAttiva && (
        <p className="text-center text-red-500 text-base">{errore}</p>
      )}

      {/* ── CORPO PRINCIPALE ── */}
      {/* Renderizzato solo quando: i dati dell'utente sono arrivati E il caricamento è finito */}
      {utente && !caricamento && (
        <div className="flex flex-col gap-8">

          {/* ══════════════════════════════════════════════ */}
          {/* BLOCCO 1: DATI NON MODIFICABILI                */}
          {/* ══════════════════════════════════════════════ */}
          <div
            className="rounded-xl flex flex-col gap-4"
            style={{
              backgroundColor: "#f0f4e8",  // sfondo verde chiarissimo
              border: "1px solid #c8dfc8", // bordo verde chiaro
              padding: "1.5rem 2rem",
            }}
          >
            {/* Titolo della sezione */}
            <h2
              className="text-base font-bold"
              style={{ color: "#5a7a5a", marginBottom: "0.5rem" }}
            >
              Dati personali
            </h2>

            {/*
              Costruzione dell'array dei campi da visualizzare:
              1. Campi comuni a tutti gli utenti (codice fiscale, nome, cognome, ecc.)
              2. I campiExtra (es. partitaIva) vengono aggiunti in fondo con lo spread (...)
              3. Ogni elemento dell'array viene trasformato in una riga label → valore
            */}
            {[
              { label: "Codice fiscale",  valore: utente.codiceFiscale },
              { label: "Nome",            valore: utente.nome },
              { label: "Cognome",         valore: utente.cognome },
              // split("T")[0]: prende solo la data (es. "1980-03-15") ignorando l'orario ISO
              { label: "Data di nascita", valore: utente.dataNascita?.split("T")[0] },
              { label: "Genere",          valore: utente.genere },
              { label: "Email",           valore: utente.email },
              // Espansione dei campiExtra con map: ogni { label, chiave } diventa { label, valore }
              // String() converte eventuali booleani (es. abbonamento: true) in testo leggibile
              ...campiExtra.map(({ label, chiave }) => ({
                label,
                valore: utente[chiave] !== undefined ? String(utente[chiave]) : "—",
              })),
            ].map(({ label, valore }) => (
              // Riga singola: etichetta a sinistra, valore a destra
              // key={label}: chiave univoca richiesta da React per gli elementi di una lista
              <div
                key={label}
                className="flex justify-between items-center"
                style={{ borderBottom: "1px solid #d1d5db", paddingBottom: "0.6rem" }}
              >
                {/* Etichetta del campo (es. "Nome", "Email") */}
                <span className="text-gray-500 text-sm font-medium">{label}</span>

                {/* Valore del campo */}
                {/* maxWidth 55%: evita che valori lunghi (es. email) occupino tutta la riga */}
                {/* wordBreak break-word: va a capo se il valore è troppo lungo */}
                <span
                  className="text-gray-800 text-sm font-semibold text-right"
                  style={{ maxWidth: "55%", wordBreak: "break-word" }}
                >
                  {/* Se il valore è vuoto, null o undefined, mostra "—" come segnaposto */}
                  {valore || "—"}
                </span>
              </div>
            ))}
          </div>

          {/* ══════════════════════════════════════════════ */}
          {/* BLOCCO 2: DATI MODIFICABILI                    */}
          {/* ══════════════════════════════════════════════ */}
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

              {/* Rendering condizionale: input se in modifica, testo altrimenti */}
              {modificaAttiva ? (
                // Input controllato: il valore è legato allo stato form.indirizzo
                // onChange aggiorna solo il campo indirizzo mantenendo gli altri invariati (...form)
                <input
                  type="text"
                  value={form.indirizzo}
                  onChange={(e) => setForm({ ...form, indirizzo: e.target.value })}
                  className="border-2 border-[#7ab87a] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3a6b3a] bg-white w-full"
                  // focus:border-[#3a6b3a]: bordo più scuro quando il campo è attivo
                />
              ) : (
                // Modalità visualizzazione: testo semplice non modificabile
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
                // type="tel": su mobile mostra la tastiera numerica anziché quella alfabetica
                <input
                  type="tel"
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

          {/* ── MESSAGGIO DI SUCCESSO (dopo il salvataggio) ── */}
          {/* Visibile solo se messaggio è una stringa non vuota */}
          {messaggio && (
            <p className="text-center text-green-600 font-medium">{messaggio}</p>
          )}

          {/* ── MESSAGGIO DI ERRORE (durante la modifica) ── */}
          {/* Visibile solo se c'è un errore E siamo in modalità modifica */}
          {errore && modificaAttiva && (
            <p className="text-center text-red-500 font-medium">{errore}</p>
          )}

          {/* ── BOTTONI DI AZIONE ── */}
          {/* justify-center: i bottoni sono centrati orizzontalmente */}
          <div className="flex justify-center gap-4 mt-2">

            {/* Se NON siamo in modifica: mostra solo il bottone "Modifica profilo" */}
            {!modificaAttiva ? (
              <button
                onClick={() => setModificaAttiva(true)} // attiva la modalità modifica
                className="font-bold text-base text-white rounded-full transition-all hover:opacity-90"
                style={{
                  backgroundColor: "#5a7a5a", // verde medio
                  padding: "1rem 3rem",        // padding ampio per un bottone ben proporzionato
                }}
              >
                ✏️ Modifica profilo
              </button>
            ) : (
              // Se siamo in modifica: mostra "Salva" e "Annulla" affiancati
              <>
                {/* Bottone SALVA: chiama onSalva (definita nel componente padre) */}
                {/* Il padre gestisce la chiamata API e aggiorna lo stato */}
                <button
                  onClick={onSalva}
                  className="font-bold text-base text-white rounded-full transition-all hover:opacity-90"
                  style={{
                    backgroundColor: "#3a6b3a", // verde scuro per l'azione principale
                    padding: "1rem 3rem",
                  }}
                >
                  💾 Salva
                </button>

                {/* Bottone ANNULLA: chiama onAnnulla (definita nel componente padre) */}
                {/* Il padre ripristina i valori originali e disattiva la modifica */}
                <button
                  onClick={onAnnulla}
                  className="font-bold text-base rounded-full border-2 transition-all hover:bg-gray-100"
                  style={{
                    borderColor: "#5a7a5a", // bordo verde per coerenza visiva
                    color: "#5a7a5a",       // testo verde invece che bianco (azione secondaria)
                    padding: "1rem 3rem",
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
