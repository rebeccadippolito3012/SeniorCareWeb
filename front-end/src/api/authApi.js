// ============================================================
// authApi.js — Tutte le chiamate API dell'applicazione
// Questo file centralizza le chiamate al backend
// Se cambia l'URL del backend, lo cambi solo qui
// ============================================================

// URL base del backend — modifica solo questa riga se cambia il server
const BASE_URL = "https://localhost:7259";

// ─────────────────────────────────────────────────────────
// FUNZIONE HELPER: getAuthHeader
// Restituisce gli header con il token JWT
// Usata in tutte le chiamate che richiedono autenticazione
// ─────────────────────────────────────────────────────────
// Header per GET (senza Content-Type — il backend ASP.NET lo rifiuta nelle GET)
const getAuthHeader = () => {
  const token = sessionStorage.getItem("token");
  return {
    "Authorization": token ? `Bearer ${token}` : "",
  };
};

// Header per POST / PUT / DELETE con body JSON
const getAuthHeaderJson = () => {
  const token = sessionStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    "Authorization": token ? `Bearer ${token}` : "",
  };
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: login
// Manda email e password al backend
// Riceve il token JWT e lo salva nel sessionStorage
// API: POST /api/auth/login
// ─────────────────────────────────────────────────────────
export const login = async (email, password) => {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" }, // login non ha token ancora
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error("Credenziali errate. Riprova.");
  }

  const data = await response.json();

  sessionStorage.setItem("token", data.token);
  sessionStorage.setItem("loggato", "true");

  return data;
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: isFornitore
// Controlla se l'utente loggato è fornitore o anziano
// API: GET /api/Fornitore/IsUtenteFornitore
// Restituisce: true se fornitore, false se anziano
// ─────────────────────────────────────────────────────────
export const isFornitore = async () => {
  const response = await fetch(`${BASE_URL}/api/Fornitore/IsUtenteFornitore`, {
    method: "GET",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Errore nel controllo del ruolo utente.");
  }

  const testo = await response.text();
  return testo === "true";
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: registerUtente
// Registra un nuovo utente anziano
// API: POST /api/auth/register
// ─────────────────────────────────────────────────────────
export const registerUtente = async (datiForm) => {
  const response = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datiForm),
  });

  if (!response.ok) {
    try {
      const errore = await response.json();
      throw new Error(errore.message || "Errore durante la registrazione.");
    } catch {
      throw new Error("Errore durante la registrazione. Riprova.");
    }
  }

  return true;
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: registerFornitore
// Registra un nuovo fornitore di servizi
// API: POST /api/auth/register-fornitore
// ─────────────────────────────────────────────────────────
export const registerFornitore = async (datiForm) => {
  const response = await fetch(`${BASE_URL}/api/auth/register-fornitore`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datiForm),
  });

  if (!response.ok) {
    try {
      const errore = await response.json();
      throw new Error(errore.message || "Errore durante la registrazione.");
    } catch {
      throw new Error("Errore durante la registrazione. Riprova.");
    }
  }

  return true;
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: logout
// Chiama il backend per terminare la sessione
// Rimuove il token e torna alla pagina di benvenuto
// API: POST /api/auth/logout
// ─────────────────────────────────────────────────────────
export const logout = async () => {
  try {
    await fetch(`${BASE_URL}/api/auth/logout`, {
      method: "POST",
      headers: getAuthHeaderJson(),
    });
  } catch {
    // Anche se il backend fallisce, facciamo logout lato frontend
  } finally {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("loggato");
    sessionStorage.removeItem("tipoUtente");
    window.location.href = "/";
  }
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: getUser
// Prende i dati dell'utente loggato
// Usata nella Navbar per mostrare il nome utente
// API: GET /api/Utente/GetUser
// Restituisce: { codiceFiscale, nome, cognome, email, ... }
// ─────────────────────────────────────────────────────────
export const getUser = async () => {
  const response = await fetch(`${BASE_URL}/api/Utente/GetUser`, {
    method: "GET",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Errore nel caricamento del profilo utente.");
  }

  const data = await response.json();
  return Array.isArray(data) ? data[0] : data;
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: updateProfilo
// Aggiorna i dati modificabili dell'utente loggato
// API: PUT /api/Utente/UpdateProfilo
// Accetta: { indirizzo, cittaResidenza, telefono }
// ─────────────────────────────────────────────────────────
export const updateProfilo = async (dati) => {
  const response = await fetch(`${BASE_URL}/api/Utente/UpdateProfilo`, {
    method: "PUT",
    headers: getAuthHeaderJson(),
    body: JSON.stringify({
      indirizzo: dati.indirizzo,
      cittaResidenza: dati.cittaResidenza,
      telefono: dati.telefono,
    }),
  });

  if (!response.ok) {
    throw new Error("Errore durante l'aggiornamento del profilo.");
  }

  return true;
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: getFornitore
// Carica il profilo completo del fornitore loggato
// API: GET /api/Fornitore/DettaglioFornitore
// Restituisce: { codiceFiscale, nome, cognome, email,
//   indirizzo, cittaResidenza, telefono,
//   partitaIvaFornitore, abbonamento }
// ─────────────────────────────────────────────────────────
export const getFornitore = async () => {
  const response = await fetch(`${BASE_URL}/api/Fornitore/DettaglioFornitore`, {
    method: "GET",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Errore nel caricamento del profilo fornitore.");
  }

  const testo = await response.text();
  return JSON.parse(testo);
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: getServiziFornitore
// Recupera tutti i servizi pubblicati dal fornitore loggato
// Prima prende il codiceFiscale dal profilo, poi chiama l'API corretta
// API: GET /api/Gestione/ServiziByFornitore/{codiceFiscale}
// Restituisce array di servizi:
// { codServizio, nomeServizio, descrizione, categoria,
//   cittaErogazione, tariffaBase, durataStimata }
// ─────────────────────────────────────────────────────────
export const getServiziFornitore = async () => {
  const profilo = await getFornitore();
  const codiceFiscale = profilo?.codiceFiscale;

  if (!codiceFiscale) {
    throw new Error("Codice fiscale fornitore non trovato.");
  }

  const response = await fetch(
    `${BASE_URL}/api/Gestione/ServiziByFornitore/${encodeURIComponent(codiceFiscale)}`,
    {
      method: "GET",
      headers: getAuthHeader(),
    }
  );

  if (!response.ok) {
    throw new Error("Errore nel caricamento dei servizi.");
  }

  const testo = await response.text();
  return JSON.parse(testo);
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: creaServizio
// Pubblica un nuovo servizio del fornitore
// API: POST /api/Fornitore/CreaServizio
// Accetta: { nomeServizio, descrizione, categoria,
//            cittaErogazione, tariffaBase, durataStimata }
// ─────────────────────────────────────────────────────────
export const creaServizio = async (dati) => {
  const response = await fetch(`${BASE_URL}/api/Fornitore/CreaServizio`, {
    method: "POST",
    headers: getAuthHeaderJson(),
    body: JSON.stringify(dati),
  });

  if (!response.ok) {
    throw new Error("Errore durante la creazione del servizio.");
  }

  return await response.json();
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: modificaServizio
// Modifica un servizio esistente del fornitore
// API: PUT /api/Servizio/Update/{codServizio}
// Accetta: codServizio (numero) + dati aggiornati
// ─────────────────────────────────────────────────────────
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

  if (!response.ok) {
    throw new Error("Errore durante la modifica del servizio.");
  }

  return true;
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: eliminaServizio
// Elimina un servizio tramite query params
// API: DELETE /api/Gestione/Elimina
//   ?codiceFiscaleFornitore=...&codServizio=...
// ─────────────────────────────────────────────────────────
export const eliminaServizio = async (codServizio) => {
  const profilo = await getFornitore();
  const codiceFiscaleFornitore = profilo?.codiceFiscale;

  const params = new URLSearchParams({ codiceFiscaleFornitore, codServizio });
  const response = await fetch(`${BASE_URL}/api/Gestione/Elimina?${params}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Errore durante l'eliminazione del servizio.");
  }

  return true;
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: getPrenotazioniFornitore
// Recupera tutte le prenotazioni ricevute dal fornitore
// API: GET /api/Fornitore/GetPrenotazioniFornitore
// Restituisce array di prenotazioni:
// { codPrenotazione, nomeServizio, nomeUtente, cognomeUtente,
//   dataPrenotazione, stato }
// ─────────────────────────────────────────────────────────
export const getPrenotazioniFornitore = async () => {
  const response = await fetch(`${BASE_URL}/api/Fornitore/GetPrenotazioniFornitore`, {
    method: "GET",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Errore nel caricamento delle prenotazioni.");
  }

  return await response.json();
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: aggiornaStatoPrenotazione
// Aggiorna lo stato di una prenotazione (es. accettata/rifiutata)
// API: PUT /api/Fornitore/AggiornaStatoPrenotazione/{codPrenotazione}
// Accetta: codPrenotazione (numero) + { stato: "Accettata" | "Rifiutata" }
// ─────────────────────────────────────────────────────────
export const aggiornaStatoPrenotazione = async (codPrenotazione, stato) => {
  const response = await fetch(
    `${BASE_URL}/api/Fornitore/AggiornaStatoPrenotazione/${codPrenotazione}`,
    {
      method: "PUT",
      headers: getAuthHeaderJson(),
      body: JSON.stringify({ stato }),
    }
  );

  if (!response.ok) {
    throw new Error("Errore durante l'aggiornamento della prenotazione.");
  }

  return true;
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: ricercaServizi
// Cerca servizi per NOME o per CATEGORIA
// L'utente scrive nella barra di ricerca della Navbar
// API: GET /api/Gestione/RicercaNomeCategoria?testoRicerca=...
// Restituisce array di servizi con questi campi:
// { codServizio, nomeServizio, descrizione, categoria,
//   cittaErogazione, tariffaBase, durataStimata,
//   nomeFornitore, cognomeFornitore, emailFornitore, telefonoFornitore }
// ─────────────────────────────────────────────────────────
export const ricercaServizi = async (testoRicerca) => {
  const response = await fetch(
    `${BASE_URL}/api/Gestione/RicercaNomeCategoria?testoRicerca=${encodeURIComponent(testoRicerca)}`,
    {
      method: "GET",
      headers: getAuthHeader(),
    }
  );

  if (!response.ok) {
    throw new Error("Errore nella ricerca dei servizi.");
  }

  const data = await response.json();
  return data;
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: getDettaglioServizio
// Recupera i dettagli di un singolo servizio tramite il suo codice
// API: GET /api/Servizio/Dettaglio/{codServizio}
// Restituisce: { codServizio, nomeServizio, descrizione, categoria,
//               cittaErogazione, tariffaBase, durataStimata }
// ─────────────────────────────────────────────────────────
export const getDettaglioServizio = async (codServizio) => {
  const response = await fetch(`${BASE_URL}/api/Servizio/Dettaglio/${codServizio}`, {
    method: "GET",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Errore nel caricamento del dettaglio servizio.");
  }

  return await response.json();
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: inserisciServizio
// Inserisce un nuovo servizio per il fornitore loggato
// API: POST /api/Servizio/Inserisci
// Accetta: { nome, descrizione, categoria, citta,
//            tariffaBase, durataStimata }
// ─────────────────────────────────────────────────────────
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

  if (!response.ok) {
    throw new Error("Errore durante l'inserimento del servizio.");
  }

  return true;
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: aggiornaServizio  (alias per modificaServizio con endpoint corretto)
// Aggiorna i dati di un servizio esistente
// API: PUT /api/Servizio/Update/{codServizio}
// Accetta: codServizio (numero) + { nome, descrizione, categoria,
//           citta, tariffaBase, durataStimata }
// ─────────────────────────────────────────────────────────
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

  if (!response.ok) {
    throw new Error("Errore durante la modifica del servizio.");
  }

  return true;
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: eliminaServizioGestione
// Elimina un servizio tramite il codice fiscale del fornitore e il codice servizio
// API: DELETE /api/Gestione/Elimina
//   ?codiceFiscaleFornitore=...&codServizio=...
// ─────────────────────────────────────────────────────────
export const eliminaServizioGestione = async (codiceFiscaleFornitore, codServizio) => {
  const params = new URLSearchParams({ codiceFiscaleFornitore, codServizio });
  const response = await fetch(`${BASE_URL}/api/Gestione/Elimina?${params}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Errore durante l'eliminazione del servizio.");
  }

  return true;
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: getTuttiServizi
// Recupera TUTTI i servizi presenti nel DB con i dati del fornitore
// Usata nella pagina TuttiServizi per mostrare il catalogo completo
// API: GET /api/Gestione/TuttiServiziConFornitori
// Restituisce array di ServizioFornitoreDto
// ─────────────────────────────────────────────────────────
export const getTuttiServizi = async () => {
  const response = await fetch(`${BASE_URL}/api/Gestione/TuttiServiziConFornitori`, {
    method: "GET",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Errore nel caricamento dei servizi.");
  }

  return await response.json();
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: filtraServizi
// Filtra i servizi per categoria, città e/o tariffa massima
// Tutti i parametri sono opzionali — manda solo quelli che servono
// API: GET /api/Gestione/Ricerca?categoria=...&citta=...&tariffaMax=...
// Restituisce array di ServizioFornitoreDto
// ─────────────────────────────────────────────────────────
export const filtraServizi = async ({ categoria, citta, tariffaMax } = {}) => {
  const params = new URLSearchParams();
  if (categoria)  params.append("categoria", categoria);
  if (citta)      params.append("citta", citta);
  if (tariffaMax) params.append("tariffaMax", tariffaMax);

  const response = await fetch(
    `${BASE_URL}/api/Gestione/Ricerca?${params.toString()}`,
    {
      method: "GET",
      headers: getAuthHeader(),
    }
  );

  if (!response.ok) {
    throw new Error("Errore nel filtraggio dei servizi.");
  }

  return await response.json();
};

// ─────────────────────────────────────────────────────────
// FUNZIONE: getServiziOrdinati
// Recupera i servizi ordinati per tariffa, categoria o durata
// @ordinaPer: "tariffa" | "categoria" | "durata"
// @direzione: "ASC" | "DESC"
// API: GET /api/Gestione/ServiziOrdinatiUtente?ordinaPer=...&direzione=...
// Restituisce array di ServizioFornitoreDto
// ─────────────────────────────────────────────────────────
export const getServiziOrdinati = async (ordinaPer = "tariffa", direzione = "ASC") => {
  const params = new URLSearchParams({ ordinaPer, direzione });

  const response = await fetch(
    `${BASE_URL}/api/Gestione/ServiziOrdinatiUtente?${params.toString()}`,
    {
      method: "GET",
      headers: getAuthHeader(),
    }
  );

  if (!response.ok) {
    throw new Error("Errore nell'ordinamento dei servizi.");
  }

  return await response.json();
};
