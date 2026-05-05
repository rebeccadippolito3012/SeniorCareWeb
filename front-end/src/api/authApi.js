// ============================================================
// authApi.js — Tutte le chiamate API dell'applicazione
// ============================================================

// URL base del server backend (API ASP.NET Core in locale con HTTPS)
const BASE_URL = "https://localhost:7259";

/**
 * Restituisce l'header HTTP con il token JWT per le richieste autenticate.
 * Legge il token dalla sessionStorage (rimane solo durante la sessione del browser).
 * Usata per richieste che NON inviano JSON nel body (es. GET, DELETE).
 */
const getAuthHeader = () => {
  const token = sessionStorage.getItem("token"); // recupera il token salvato al login
  return {
    "Authorization": token ? `Bearer ${token}` : "", // se il token esiste, lo include come Bearer altrimenti stringa vuota
    "Accept": "application/json"                      // indica che ci aspettiamo una risposta JSON
  };
};

/**
 * Restituisce l'header HTTP con token JWT E Content-Type JSON.
 * Usata per richieste che inviano dati nel body (es. POST, PUT).
 */
const getAuthHeaderJson = () => {
  const token = sessionStorage.getItem("token");
  return {
    "Content-Type": "application/json",              // indichiamo che mandiamo JSON nel body
    "Accept": "application/json",                    // ci aspettiamo JSON in risposta
    "Authorization": token ? `Bearer ${token}` : "", // token per autenticazione
  };
};

// ─────────────────────────────────────────────────────────
// AUTH — Funzioni di autenticazione
// ─────────────────────────────────────────────────────────

/**
 * Effettua il login di un utente con email e password.
 * Se le credenziali sono corrette, il server restituisce un token JWT
 * che viene salvato nella sessionStorage per le richieste successive.
 *
 * @param {string} email - Email dell'utente
 * @param {string} password - Password dell'utente
 * @returns {object} I dati restituiti dal server (incluso il token)
 * @throws {Error} Se le credenziali sono errate o la chiamata fallisce
 */
export const login = async (email, password) => {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST", // chiamata POST all'endpoint di login
    headers: { "Content-Type": "application/json" }, // nessun token ancora, non siamo loggati
    body: JSON.stringify({ email, password }),         // inviamo le credenziali come JSON
  });
  if (!response.ok) throw new Error("Credenziali errate. Riprova."); // se il server risponde con un errore (es. 401), lanciamo un'eccezione
  const data = await response.json();     //convertiamo la risposta JSON in un oggetto JavaScript
  sessionStorage.setItem("token", data.token);   // salviamo il token JWT ricevuto
  sessionStorage.setItem("loggato", "true");     // flag per sapere che l'utente è autenticato
  return data;      // restituiamo i dati ricevuti dal server (es. per usare il token immediatamente)
};

/**
 * Verifica se l'utente attualmente loggato è un Fornitore.
 * Chiama un endpoint dedicato che controlla il ruolo lato server.
 *
 * @returns {boolean} true se l'utente è un fornitore, false altrimenti
 * @throws {Error} Se la chiamata fallisce
 */
export const isFornitore = async () => {
  const response = await fetch(`${BASE_URL}/api/Fornitore/IsUtenteFornitore`, {
    method: "GET",
    headers: getAuthHeader(), // serve il token per sapere chi è l'utente
  });
  if (!response.ok) throw new Error("Errore nel controllo del ruolo utente.");
  const testo = await response.text();   // il server risponde con la stringa "true" o "false"
  return testo === "true";               // convertiamo la stringa nel booleano corrispondente
};

/**
 * Registra un nuovo utente normale (anziano) nel sistema.
 *
 * @param {object} datiForm - Oggetto con tutti i campi del form di registrazione
 * @returns {boolean} true se la registrazione è andata a buon fine
 * @throws {Error} Se la registrazione fallisce (con messaggio dal server se disponibile)
 */
export const registerUtente = async (datiForm) => {
  const response = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datiForm), // tutti i dati del form vengono serializzati in JSON
  });
  if (!response.ok) {
    try {
      const errore = await response.json();
      // proviamo a leggere il messaggio di errore dal corpo della risposta
      throw new Error(errore.message || "Errore durante la registrazione.");
    } catch {
      // se la risposta non è JSON valido, usiamo un messaggio generico
      throw new Error("Errore durante la registrazione. Riprova.");
    }
  }
  return true;
};

/**
 * Registra un nuovo utente con ruolo Fornitore nel sistema.
 * Usa un endpoint diverso rispetto alla registrazione utente normale.
 *
 * @param {object} datiForm - Oggetto con tutti i campi del form di registrazione fornitore
 * @returns {boolean} true se la registrazione è andata a buon fine
 * @throws {Error} Se la registrazione fallisce
 */
export const registerFornitore = async (datiForm) => {
  const response = await fetch(`${BASE_URL}/api/auth/register-fornitore`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },  //body in jsons
    body: JSON.stringify(datiForm), //tutti i datiform vengono serializzati in json
  });
  if (!response.ok) {
    try {
      const errore = await response.json();
      throw new Error(errore.message || "Errore durante la registrazione.");
    } catch { throw new Error("Errore durante la registrazione. Riprova."); }
  }
  return true;
};

/**
 * Effettua il logout dell'utente.
 * Chiama l'endpoint di logout sul server (per invalidare eventualmente il token lato server),
 * poi rimuove tutti i dati dalla sessionStorage e reindirizza alla home.
 * Anche se la chiamata al server fallisce, il logout lato frontend viene eseguito comunque
 * grazie al blocco finally (garantisce sempre la pulizia della sessione locale).
 */
export const logout = async () => {
  try {
    await fetch(`${BASE_URL}/api/auth/logout`, {
      method: "POST",
      headers: getAuthHeaderJson(), // inviamo il token così il server sa chi si sta sloggando
    });
  } catch { /* se la chiamata fallisce, procediamo comunque con il logout locale */ }
  finally {
    // il blocco finally viene eseguito SEMPRE, sia in caso di successo che di errore
    sessionStorage.removeItem("token");       // rimuoviamo il token JWT
    sessionStorage.removeItem("loggato");    // rimuoviamo il flag di login
    sessionStorage.removeItem("tipoUtente"); // rimuoviamo il tipo di utente salvato
    window.location.href = "/";              // reindirizzamo alla pagina di login/home
  }
};

// ─────────────────────────────────────────────────────────
// UTENTE / FORNITORE — Gestione del profilo
// ─────────────────────────────────────────────────────────

/**
 * Recupera i dati del profilo dell'utente loggato.
 * Il server identifica l'utente tramite il token JWT nell'header.
 *
 * @returns {object} Oggetto con i dati del profilo utente
 * @throws {Error} Se il caricamento fallisce
 */
export const getUser = async () => {
  const response = await fetch(`${BASE_URL}/api/Utente/GetUser`, {
    method: "GET",
    headers: getAuthHeader(), //dobbiamo sapere il token
  });
  if (!response.ok) throw new Error("Errore nel caricamento del profilo utente.");
  const data = await response.json();
  // il server potrebbe restituire un array o un oggetto singolo: gestiamo entrambi i casi
  return Array.isArray(data) ? data[0] : data;
};

/**
 * Aggiorna i dati del profilo dell'utente loggato.
 * Invia solo i campi modificabili: indirizzo, città e telefono.
 *
 * @param {object} dati - Oggetto con i campi da aggiornare
 * @param {string} dati.indirizzo - Nuovo indirizzo di residenza
 * @param {string} dati.cittaResidenza - Nuova città di residenza
 * @param {string} dati.telefono - Nuovo numero di telefono
 * @returns {boolean} true se l'aggiornamento è andato a buon fine
 * @throws {Error} Se l'aggiornamento fallisce
 */
export const updateProfilo = async (dati) => {
  const response = await fetch(`${BASE_URL}/api/Utente/UpdateProfilo`, {
    method: "PUT",
    headers: getAuthHeaderJson(), //abbiamo bisogno del token e del json nel body;
    body: JSON.stringify({
      indirizzo: dati.indirizzo,
      cittaResidenza: dati.cittaResidenza,
      telefono: dati.telefono,
      // nota: non mandiamo email o nome perché non sono modificabili
    }),
  });
  if (!response.ok) throw new Error("Errore durante l'aggiornamento del profilo.");
  return true;
};

/**
 * Recupera i dati del profilo del fornitore loggato.
 * A differenza di getUser, la risposta viene letta come testo e poi parsata manualmente
 * (probabilmente per gestire encoding particolari restituiti dal server).
 *
 * @returns {object} Oggetto con i dati del profilo fornitore (incluso il codiceFiscale)
 * @throws {Error} Se il caricamento fallisce
 */
export const getFornitore = async () => {
  const response = await fetch(`${BASE_URL}/api/Fornitore/DettaglioFornitore`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Errore nel caricamento del profilo fornitore.");
  const testo = await response.text(); // leggiamo come testo grezzo
  return JSON.parse(testo);            // poi lo convertiamo in oggetto JS manualmente
};

// ─────────────────────────────────────────────────────────
// SERVIZI — Gestione dei servizi offerti dai fornitori
// ─────────────────────────────────────────────────────────

/**
 * Recupera tutti i servizi offerti dal fornitore loggato.
 * Prima recupera il profilo fornitore per ottenere il codice fiscale,
 * poi lo usa come chiave per filtrare i servizi sull'endpoint di gestione.
 *
 * @returns {Array} Lista dei servizi del fornitore
 * @throws {Error} Se il codice fiscale non è disponibile o la chiamata fallisce
 */
export const getServiziFornitore = async () => {
  const profilo = await getFornitore();            // prima recuperiamo il profilo
  const codiceFiscale = profilo?.codiceFiscale;    // estraiamo il codice fiscale (con optional chaining)
  if (!codiceFiscale) throw new Error("Codice fiscale fornitore non trovato.");
  const response = await fetch(
    // usiamo encodeURIComponent per evitare problemi con caratteri speciali nell'URL
    `${BASE_URL}/api/Gestione/ServiziByFornitore/${encodeURIComponent(codiceFiscale)}`,
    { method: "GET", headers: getAuthHeader() }      //GET con token di autenticazione
  );
  if (!response.ok) throw new Error("Errore nel caricamento dei servizi.");
  const testo = await response.text();   // leggiamo come testo (come in getFornitore, per gestire encoding)
  return JSON.parse(testo);     // convertiamo manualmente in oggetto JS
};

/**
 * Crea un nuovo servizio tramite l'endpoint del fornitore.
 *
 * @param {object} dati - Dati del nuovo servizio da creare
 * @returns {object} Il servizio creato (con l'ID assegnato dal server)
 * @throws {Error} Se la creazione fallisce
 */
export const creaServizio = async (dati) => {
  const response = await fetch(`${BASE_URL}/api/Fornitore/CreaServizio`, {
    method: "POST",
    headers: getAuthHeaderJson(),
    body: JSON.stringify(dati),
  });
  if (!response.ok) throw new Error("Errore durante la creazione del servizio.");
  return await response.json(); // restituiamo l'oggetto creato (utile per avere il codServizio)
};

/**
 * Modifica un servizio esistente identificato dal suo codice.
 * Invia solo i campi modificabili del servizio.
 *
 * @param {number|string} codServizio - Codice identificativo del servizio
 * @param {object} dati - Nuovi dati del servizio
 * @returns {boolean} true se la modifica è andata a buon fine
 * @throws {Error} Se la modifica fallisce
 */
export const modificaServizio = async (codServizio, dati) => {
  const response = await fetch(`${BASE_URL}/api/Servizio/Update/${codServizio}`, {
    method: "PUT",
    headers: getAuthHeaderJson(),
    body: JSON.stringify({
      nome: dati.nome,
      descrizione: dati.descrizione,
      categoria: dati.categoria,
      citta: dati.citta,
      tariffaBase: dati.tariffaBase,
      durataStimata: dati.durataStimata,
    }),
  });
  if (!response.ok) throw new Error("Errore durante la modifica del servizio.");
  return true;
};

/**
 * Elimina un servizio del fornitore loggato.
 * Prima recupera il profilo fornitore per ottenere il codice fiscale,
 * poi lo invia come parametro query insieme al codice del servizio.
 *
 * @param {number|string} codServizio - Codice del servizio da eliminare
 * @returns {boolean} true se l'eliminazione è andata a buon fine
 * @throws {Error} Se l'eliminazione fallisce
 */
export const eliminaServizio = async (codServizio) => {
  const profilo = await getFornitore();
  const codiceFiscaleFornitore = profilo?.codiceFiscale;
  // URLSearchParams costruisce automaticamente la query string (es. ?codServizio=5&codiceFiscale=...)
  const params = new URLSearchParams({ codiceFiscaleFornitore, codServizio });
  const response = await fetch(`${BASE_URL}/api/Gestione/Elimina?${params}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Errore durante l'eliminazione del servizio.");
  return true;
};

/**
 * Elimina un servizio specificando esplicitamente il codice fiscale del fornitore.
 * Usata dagli amministratori o da contesti dove il codice fiscale è già noto
 * (es. gestione admin lato backoffice), senza dover recuperare prima il profilo.
 *
 * @param {string} codiceFiscaleFornitore - CF del fornitore proprietario del servizio
 * @param {number|string} codServizio - Codice del servizio da eliminare
 * @returns {boolean} true se l'eliminazione è andata a buon fine
 * @throws {Error} Se l'eliminazione fallisce
 */
export const eliminaServizioGestione = async (codiceFiscaleFornitore, codServizio) => {
  const params = new URLSearchParams({ codiceFiscaleFornitore, codServizio });
  const response = await fetch(`${BASE_URL}/api/Gestione/Elimina?${params}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Errore durante l'eliminazione del servizio.");
  return true;
};

/**
 * Aggiorna un servizio esistente (funzione analoga a modificaServizio).
 * Nota: questa funzione è praticamente identica a modificaServizio —
 * potrebbe essere stata creata in momenti diversi dello sviluppo.
 *
 * @param {number|string} codServizio - Codice del servizio da aggiornare
 * @param {object} dati - Nuovi dati del servizio
 * @returns {boolean} true se l'aggiornamento è andato a buon fine
 * @throws {Error} Se l'aggiornamento fallisce
 */
export const aggiornaServizio = async (codServizio, dati) => {
  const response = await fetch(`${BASE_URL}/api/Servizio/Update/${codServizio}`, {
    method: "PUT",
    headers: getAuthHeaderJson(),
    body: JSON.stringify({
      nome: dati.nome,
      descrizione: dati.descrizione,
      categoria: dati.categoria,
      citta: dati.citta,
      tariffaBase: dati.tariffaBase,
      durataStimata: dati.durataStimata,
    }),
  });
  if (!response.ok) throw new Error("Errore durante la modifica del servizio.");
  return true;
};

/**
 * Recupera il dettaglio completo di un singolo servizio tramite il suo codice.
 *
 * @param {number|string} codServizio - Codice identificativo del servizio
 * @returns {object} Oggetto con tutti i dettagli del servizio
 * @throws {Error} Se il caricamento fallisce
 */
export const getDettaglioServizio = async (codServizio) => {
  const response = await fetch(`${BASE_URL}/api/Servizio/Dettaglio/${codServizio}`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Errore nel caricamento del dettaglio servizio.");
  return await response.json();    // convertiamo e restituiamo l'oggetto servizio
};

/**
 * Inserisce un nuovo servizio tramite l'endpoint generico di inserimento.
 * Simile a creaServizio ma usa un endpoint diverso e non restituisce l'oggetto creato.
 *
 * @param {object} dati - Dati del servizio da inserire
 * @returns {boolean} true se l'inserimento è andato a buon fine
 * @throws {Error} Se l'inserimento fallisce
 */
export const inserisciServizio = async (dati) => {
  const response = await fetch(`${BASE_URL}/api/Servizio/Inserisci`, {
    method: "POST",
    headers: getAuthHeaderJson(),
    body: JSON.stringify({
      nome: dati.nome,
      descrizione: dati.descrizione,
      categoria: dati.categoria,
      citta: dati.citta,
      tariffaBase: dati.tariffaBase,
      durataStimata: dati.durataStimata,
    }),
  });
  if (!response.ok) throw new Error("Errore durante l'inserimento del servizio.");
  return true;
};

/**
 * Ricerca servizi per nome o categoria tramite testo libero.
 * Il testo viene codificato con encodeURIComponent per gestire spazi e caratteri speciali.
 *
 * @param {string} testoRicerca - Testo da cercare nel nome o categoria del servizio
 * @returns {Array} Lista dei servizi corrispondenti alla ricerca
 * @throws {Error} Se la ricerca fallisce
 */
export const ricercaServizi = async (testoRicerca) => {
  const response = await fetch(
    `${BASE_URL}/api/Gestione/RicercaNomeCategoria?testoRicerca=${encodeURIComponent(testoRicerca)}`,
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nella ricerca dei servizi.");
  return await response.json();
};

/**
 * Recupera tutti i servizi disponibili con i relativi fornitori.
 * Usato per la visualizzazione pubblica del catalogo servizi.
 *
 * @returns {Array} Lista completa dei servizi con i dati del fornitore associato
 * @throws {Error} Se il caricamento fallisce
 */
export const getTuttiServizi = async () => {
  const response = await fetch(`${BASE_URL}/api/Gestione/TuttiServiziConFornitori`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Errore nel caricamento dei servizi.");
  return await response.json();
};

/**
 * Filtra i servizi in base a categoria, città e/o tariffa massima.
 * I parametri sono tutti opzionali: vengono aggiunti alla query string solo se presenti.
 *
 * @param {object} filtri - Oggetto con i filtri da applicare (tutti opzionali)
 * @param {string} [filtri.categoria] - Categoria del servizio
 * @param {string} [filtri.citta] - Città in cui viene erogato il servizio
 * @param {number} [filtri.tariffaMax] - Tariffa massima accettata
 * @returns {Array} Lista dei servizi che rispettano i filtri
 * @throws {Error} Se il filtraggio fallisce
 */
export const filtraServizi = async ({ categoria, citta, tariffaMax } = {}) => {
  const params = new URLSearchParams();   // creiamo l'oggetto per la query string (inizialmente vuoto)
  // aggiungiamo ogni parametro solo se è valorizzato (evita query string con valori vuoti)
  if (categoria)  params.append("categoria", categoria);
  if (citta)      params.append("citta", citta);
  if (tariffaMax) params.append("tariffaMax", tariffaMax);
  const response = await fetch(
    `${BASE_URL}/api/Gestione/Ricerca?${params.toString()}`,  // costruiamo l'URL con i filtri nella query string
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nel filtraggio dei servizi.");
  return await response.json();   // lista dei servizi filtrati
};

/**
 * Recupera i servizi ordinati secondo un criterio specificato.
 * Di default ordina per tariffa in modo crescente.
 *
 * @param {string} [ordinaPer="tariffa"] - Campo su cui ordinare (es. "tariffa", "nome")
 * @param {string} [direzione="ASC"] - Direzione: "ASC" (crescente) o "DESC" (decrescente)
 * @returns {Array} Lista dei servizi ordinati
 * @throws {Error} Se l'ordinamento fallisce
 */
export const getServiziOrdinati = async (ordinaPer = "tariffa", direzione = "ASC") => {
  const params = new URLSearchParams({ ordinaPer, direzione }); // costruiamo la query string con i due parametri di ordinamento
  const response = await fetch(
    `${BASE_URL}/api/Gestione/ServiziOrdinatiUtente?${params.toString()}`,  // passiamo i parametri nell'URL
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nell'ordinamento dei servizi.");
  return await response.json();
};

// ─────────────────────────────────────────────────────────
// PRENOTAZIONI — UTENTE (ANZIANO)
// ─────────────────────────────────────────────────────────

/**
 * Crea una nuova prenotazione di un servizio da parte dell'utente loggato.
 * API: POST /api/Prenotazione/CreaPrenotazione
 *
 * @param {object} dto - Dati della prenotazione
 * @param {string} dto.dataErogazione - Data in cui si vuole usufruire del servizio (ISO 8601)
 * @param {string} dto.indirizzoErogazione - Indirizzo dove verrà erogato il servizio
 * @param {string} [dto.emailFamiliare] - Email di un familiare da notificare (opzionale)
 * @param {number|string} dto.codServizio - Codice del servizio da prenotare
 * @param {string} dto.codiceFiscaleFornitore - CF del fornitore che eroga il servizio
 * @returns {boolean} true se la prenotazione è stata creata con successo
 * @throws {Error} Se la creazione fallisce
 */
export const creaPrenotazione = async (dto) => {
  const response = await fetch(`${BASE_URL}/api/Prenotazione/CreaPrenotazione`, {
    method: "POST",
    headers: getAuthHeaderJson(),  // token + JSON nel body
    body: JSON.stringify({
      dataErogazione: dto.dataErogazione,
      indirizzoErogazione: dto.indirizzoErogazione,
      emailFamiliare: dto.emailFamiliare || "", // se non fornita, inviamo stringa vuota
      codServizio: dto.codServizio,
      codiceFiscaleFornitore: dto.codiceFiscaleFornitore,
    }),
  });
  if (!response.ok) throw new Error("Errore durante la creazione della prenotazione.");
  return true;
};

/**
 * Recupera le prenotazioni effettuate dall'utente loggato.
 * Supporta il filtraggio opzionale per nome del servizio.
 * API: GET /api/Prenotazione/GetPrenotazioniEffettuateUtente?nomeServizio=...
 *
 * Struttura degli oggetti restituiti (PrenotazioniUtenteDto):
 * { codPrenotazione, dataErogazione, indirizzoErogazione, emailFamiliare,
 *   stato, controProposta, nomeServizio, nomeFornitore, cognomeFornitore,
 *   emailFornitore, telefonoFornitore }
 *
 * @param {string} [nomeServizio=""] - Filtro opzionale per nome del servizio
 * @returns {Array} Lista delle prenotazioni dell'utente
 * @throws {Error} Se il caricamento fallisce
 */
export const getPrenotazioniUtente = async (nomeServizio = "") => {
  const params = new URLSearchParams();
  // aggiungiamo il filtro solo se il testo non è vuoto (trim() rimuove gli spazi)
  if (nomeServizio.trim()) params.append("nomeServizio", nomeServizio.trim());
  const response = await fetch(
    `${BASE_URL}/api/Prenotazione/GetPrenotazioniEffettuateUtente?${params.toString()}`,  // URL con eventuale filtro
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nel caricamento delle prenotazioni.");
  return await response.json();
};

/**
 * Recupera le prenotazioni dell'utente ordinate per data di erogazione.
 * API: GET /api/Prenotazione/OrdinaPrenotazioniUtente?ordine=ASC|DESC
 *
 * @param {string} [ordine="ASC"] - Direzione di ordinamento: "ASC" o "DESC"
 * @returns {Array} Lista delle prenotazioni ordinate per data
 * @throws {Error} Se l'ordinamento fallisce
 */
export const ordinaPrenotazioniUtente = async (ordine = "ASC") => {
  const params = new URLSearchParams({ ordine });
  const response = await fetch(
    `${BASE_URL}/api/Prenotazione/OrdinaPrenotazioniUtente?${params.toString()}`,  // URL con il parametro ordine
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nell'ordinamento delle prenotazioni.");
  return await response.json();
};

// ─────────────────────────────────────────────────────────
// PRENOTAZIONI — FORNITORE
// ─────────────────────────────────────────────────────────

/**
 * Recupera le prenotazioni ricevute dal fornitore loggato.
 * Supporta il filtraggio per nome del servizio e/o stato della prenotazione.
 * API: GET /api/Prenotazione/GetPrenotazioniRicevute?nomeServizio=...&statoPrenotazione=...
 *
 * Struttura degli oggetti restituiti (PrenotazioneFornitoreDto):
 * { codPrenotazione, dataErogazione, indirizzoErogazione, emailFamiliare,
 *   stato, controProposta, nomeServizio, nomeUtente, cognomeUtente,
 *   emailUtente, telefonoUtente }
 *
 * @param {object} [filtri={}] - Filtri opzionali
 * @param {string} [filtri.nomeServizio=""] - Filtra per nome del servizio
 * @param {string|null} [filtri.statoPrenotazione=null] - Filtra per stato (es. "Confermata")
 * @returns {Array} Lista delle prenotazioni ricevute dal fornitore
 * @throws {Error} Se il caricamento fallisce
 */
export const getPrenotazioniRicevute = async ({ nomeServizio = "", statoPrenotazione = null } = {}) => {
  const params = new URLSearchParams();
  if (nomeServizio.trim()) params.append("nomeServizio", nomeServizio.trim());
  // aggiungiamo lo stato solo se è valorizzato (null o stringa vuota = nessun filtro)
  if (statoPrenotazione !== null && statoPrenotazione !== "")
    params.append("statoPrenotazione", statoPrenotazione);
  const response = await fetch(
    `${BASE_URL}/api/Prenotazione/GetPrenotazioniRicevute?${params.toString()}`,
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nel caricamento delle prenotazioni ricevute.");
  return await response.json();
};

/**
 * Recupera le prenotazioni del fornitore ordinate per data di erogazione.
 * API: GET /api/Prenotazione/OrdinaPrenotazioniByDataFornitore?ordine=ASC|DESC
 *
 * @param {string} [ordine="ASC"] - Direzione di ordinamento: "ASC" o "DESC"
 * @returns {Array} Lista delle prenotazioni del fornitore ordinate per data
 * @throws {Error} Se l'ordinamento fallisce
 */
export const ordinaPrenotazioniFornitore = async (ordine = "ASC") => {
  const params = new URLSearchParams({ ordine });
  const response = await fetch(
    `${BASE_URL}/api/Prenotazione/OrdinaPrenotazioniByDataFornitore?${params.toString()}`,
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nell'ordinamento delle prenotazioni.");
  return await response.json();
};

/**
 * Aggiorna lo stato di una prenotazione (usato dal fornitore per accettare/rifiutare).
 * API: PUT /api/Prenotazione/AggiornaStatoPrenotazione?codPrenotazione=...&nuovoStato=...&controProposta=...
 *
 * Valori possibili per nuovoStato:
 *   0 = In attesa
 *   1 = Confermata
 *   2 = Annullata
 *
 * @param {object} params - Parametri dell'aggiornamento
 * @param {number|string} params.codPrenotazione - Codice della prenotazione da aggiornare
 * @param {number} params.nuovoStato - Nuovo stato da impostare (0, 1 o 2)
 * @param {string|null} [params.controProposta=null] - Data alternativa proposta dal fornitore (ISO 8601, opzionale)
 * @returns {boolean} true se l'aggiornamento è andato a buon fine
 * @throws {Error} Se l'aggiornamento fallisce
 */
export const aggiornaStatoPrenotazione = async ({ codPrenotazione, nuovoStato, controProposta = null }) => {
  const params = new URLSearchParams({ codPrenotazione, nuovoStato });
  // la controproposta è opzionale: la aggiungiamo solo se il fornitore propone una data alternativa
  if (controProposta) params.append("controProposta", controProposta);
  const response = await fetch(
    `${BASE_URL}/api/Prenotazione/AggiornaStatoPrenotazione?${params.toString()}`,
    { method: "PUT", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore durante l'aggiornamento della prenotazione.");
  return true;
};

// Alias mantenuto per retrocompatibilità: vecchio nome della funzione
// Chi usava getPrenotazioniFornitore nel codice non deve cambiare niente
export const getPrenotazioniFornitore = getPrenotazioniRicevute;
