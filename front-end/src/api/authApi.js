// ============================================================
// authApi.js — Tutte le chiamate API dell'applicazione
// ============================================================

const BASE_URL = "https://localhost:7259";

const getAuthHeader = () => {
  const token = sessionStorage.getItem("token");
  return { "Authorization": token ? `Bearer ${token}` : "", "Accept": "application/json" };
};

const getAuthHeaderJson = () => {
  const token = sessionStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "Authorization": token ? `Bearer ${token}` : "",
  };
};

// ─────────────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────────────
export const login = async (email, password) => {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) throw new Error("Credenziali errate. Riprova.");
  const data = await response.json();
  sessionStorage.setItem("token", data.token);
  sessionStorage.setItem("loggato", "true");
  return data;
};

export const isFornitore = async () => {
  const response = await fetch(`${BASE_URL}/api/Fornitore/IsUtenteFornitore`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Errore nel controllo del ruolo utente.");
  const testo = await response.text();
  return testo === "true";
};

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
    } catch { throw new Error("Errore durante la registrazione. Riprova."); }
  }
  return true;
};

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
    } catch { throw new Error("Errore durante la registrazione. Riprova."); }
  }
  return true;
};

export const logout = async () => {
  try {
    await fetch(`${BASE_URL}/api/auth/logout`, {
      method: "POST",
      headers: getAuthHeaderJson(),
    });
  } catch { /* logout lato frontend comunque */ } finally {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("loggato");
    sessionStorage.removeItem("tipoUtente");
    window.location.href = "/";
  }
};

// ─────────────────────────────────────────────────────────
// UTENTE / FORNITORE — PROFILO
// ─────────────────────────────────────────────────────────
export const getUser = async () => {
  const response = await fetch(`${BASE_URL}/api/Utente/GetUser`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Errore nel caricamento del profilo utente.");
  const data = await response.json();
  return Array.isArray(data) ? data[0] : data;
};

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
  if (!response.ok) throw new Error("Errore durante l'aggiornamento del profilo.");
  return true;
};

export const getFornitore = async () => {
  const response = await fetch(`${BASE_URL}/api/Fornitore/DettaglioFornitore`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Errore nel caricamento del profilo fornitore.");
  const testo = await response.text();
  return JSON.parse(testo);
};

// ─────────────────────────────────────────────────────────
// SERVIZI
// ─────────────────────────────────────────────────────────
export const getServiziFornitore = async () => {
  const profilo = await getFornitore();
  const codiceFiscale = profilo?.codiceFiscale;
  if (!codiceFiscale) throw new Error("Codice fiscale fornitore non trovato.");
  const response = await fetch(
    `${BASE_URL}/api/Gestione/ServiziByFornitore/${encodeURIComponent(codiceFiscale)}`,
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nel caricamento dei servizi.");
  const testo = await response.text();
  return JSON.parse(testo);
};

export const creaServizio = async (dati) => {
  const response = await fetch(`${BASE_URL}/api/Fornitore/CreaServizio`, {
    method: "POST",
    headers: getAuthHeaderJson(),
    body: JSON.stringify(dati),
  });
  if (!response.ok) throw new Error("Errore durante la creazione del servizio.");
  return await response.json();
};

export const modificaServizio = async (codServizio, dati) => {
  const response = await fetch(`${BASE_URL}/api/Servizio/Update/${codServizio}`, {
    method: "PUT",
    headers: getAuthHeaderJson(),
    body: JSON.stringify({
      nome: dati.nome, descrizione: dati.descrizione,
      categoria: dati.categoria, citta: dati.citta,
      tariffaBase: dati.tariffaBase, durataStimata: dati.durataStimata,
    }),
  });
  if (!response.ok) throw new Error("Errore durante la modifica del servizio.");
  return true;
};

export const eliminaServizio = async (codServizio) => {
  const profilo = await getFornitore();
  const codiceFiscaleFornitore = profilo?.codiceFiscale;
  const params = new URLSearchParams({ codiceFiscaleFornitore, codServizio });
  const response = await fetch(`${BASE_URL}/api/Gestione/Elimina?${params}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Errore durante l'eliminazione del servizio.");
  return true;
};

export const eliminaServizioGestione = async (codiceFiscaleFornitore, codServizio) => {
  const params = new URLSearchParams({ codiceFiscaleFornitore, codServizio });
  const response = await fetch(`${BASE_URL}/api/Gestione/Elimina?${params}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Errore durante l'eliminazione del servizio.");
  return true;
};

export const aggiornaServizio = async (codServizio, dati) => {
  const response = await fetch(`${BASE_URL}/api/Servizio/Update/${codServizio}`, {
    method: "PUT",
    headers: getAuthHeaderJson(),
    body: JSON.stringify({
      nome: dati.nome, descrizione: dati.descrizione,
      categoria: dati.categoria, citta: dati.citta,
      tariffaBase: dati.tariffaBase, durataStimata: dati.durataStimata,
    }),
  });
  if (!response.ok) throw new Error("Errore durante la modifica del servizio.");
  return true;
};

export const getDettaglioServizio = async (codServizio) => {
  const response = await fetch(`${BASE_URL}/api/Servizio/Dettaglio/${codServizio}`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Errore nel caricamento del dettaglio servizio.");
  return await response.json();
};

export const inserisciServizio = async (dati) => {
  const response = await fetch(`${BASE_URL}/api/Servizio/Inserisci`, {
    method: "POST",
    headers: getAuthHeaderJson(),
    body: JSON.stringify({
      nome: dati.nome, descrizione: dati.descrizione,
      categoria: dati.categoria, citta: dati.citta,
      tariffaBase: dati.tariffaBase, durataStimata: dati.durataStimata,
    }),
  });
  if (!response.ok) throw new Error("Errore durante l'inserimento del servizio.");
  return true;
};

export const ricercaServizi = async (testoRicerca) => {
  const response = await fetch(
    `${BASE_URL}/api/Gestione/RicercaNomeCategoria?testoRicerca=${encodeURIComponent(testoRicerca)}`,
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nella ricerca dei servizi.");
  return await response.json();
};

export const getTuttiServizi = async () => {
  const response = await fetch(`${BASE_URL}/api/Gestione/TuttiServiziConFornitori`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Errore nel caricamento dei servizi.");
  return await response.json();
};

export const filtraServizi = async ({ categoria, citta, tariffaMax } = {}) => {
  const params = new URLSearchParams();
  if (categoria)  params.append("categoria", categoria);
  if (citta)      params.append("citta", citta);
  if (tariffaMax) params.append("tariffaMax", tariffaMax);
  const response = await fetch(
    `${BASE_URL}/api/Gestione/Ricerca?${params.toString()}`,
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nel filtraggio dei servizi.");
  return await response.json();
};

export const getServiziOrdinati = async (ordinaPer = "tariffa", direzione = "ASC") => {
  const params = new URLSearchParams({ ordinaPer, direzione });
  const response = await fetch(
    `${BASE_URL}/api/Gestione/ServiziOrdinatiUtente?${params.toString()}`,
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nell'ordinamento dei servizi.");
  return await response.json();
};

// ─────────────────────────────────────────────────────────
// PRENOTAZIONI — UTENTE (ANZIANO)
// ─────────────────────────────────────────────────────────

/**
 * Crea una nuova prenotazione
 * API: POST /api/Prenotazione/CreaPrenotazione
 * Body: { dataErogazione, indirizzoErogazione, emailFamiliare,
 *         codServizio, codiceFiscaleFornitore }
 */
export const creaPrenotazione = async (dto) => {
  const response = await fetch(`${BASE_URL}/api/Prenotazione/CreaPrenotazione`, {
    method: "POST",
    headers: getAuthHeaderJson(),
    body: JSON.stringify({
      dataErogazione: dto.dataErogazione,
      indirizzoErogazione: dto.indirizzoErogazione,
      emailFamiliare: dto.emailFamiliare || "",
      codServizio: dto.codServizio,
      codiceFiscaleFornitore: dto.codiceFiscaleFornitore,
    }),
  });
  if (!response.ok) throw new Error("Errore durante la creazione della prenotazione.");
  return true;
};

/**
 * Recupera le prenotazioni effettuate dall'utente loggato
 * API: GET /api/Prenotazione/GetPrenotazioniEffettuateUtente?nomeServizio=...
 * Restituisce array di PrenotazioniUtenteDto:
 * { codPrenotazione, dataErogazione, indirizzoErogazione, emailFamiliare,
 *   stato, controProposta, nomeServizio, nomeFornitore, cognomeFornitore,
 *   emailFornitore, telefonoFornitore }
 */
export const getPrenotazioniUtente = async (nomeServizio = "") => {
  const params = new URLSearchParams();
  if (nomeServizio.trim()) params.append("nomeServizio", nomeServizio.trim());
  const response = await fetch(
    `${BASE_URL}/api/Prenotazione/GetPrenotazioniEffettuateUtente?${params.toString()}`,
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nel caricamento delle prenotazioni.");
  return await response.json();
};

/**
 * Recupera le prenotazioni dell'utente ordinate per data
 * API: GET /api/Prenotazione/OrdinaPrenotazioniUtente?ordine=ASC|DESC
 * Stessa struttura di getPrenotazioniUtente
 */
export const ordinaPrenotazioniUtente = async (ordine = "ASC") => {
  const params = new URLSearchParams({ ordine });
  const response = await fetch(
    `${BASE_URL}/api/Prenotazione/OrdinaPrenotazioniUtente?${params.toString()}`,
    { method: "GET", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore nell'ordinamento delle prenotazioni.");
  return await response.json();
};

// ─────────────────────────────────────────────────────────
// PRENOTAZIONI — FORNITORE
// ─────────────────────────────────────────────────────────

/**
 * Recupera le prenotazioni ricevute dal fornitore loggato
 * API: GET /api/Prenotazione/GetPrenotazioniRicevute
 *   ?nomeServizio=...&statoPrenotazione=...
 * Restituisce array di PrenotazioneFornitoreDto:
 * { codPrenotazione, dataErogazione, indirizzoErogazione, emailFamiliare,
 *   stato, controProposta, nomeServizio, nomeUtente, cognomeUtente,
 *   emailUtente, telefonoUtente }
 */
export const getPrenotazioniRicevute = async ({ nomeServizio = "", statoPrenotazione = null } = {}) => {
  const params = new URLSearchParams();
  if (nomeServizio.trim()) params.append("nomeServizio", nomeServizio.trim());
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
 * Recupera le prenotazioni del fornitore ordinate per data erogazione
 * API: GET /api/Prenotazione/OrdinaPrenotazioniByDataFornitore?ordine=ASC|DESC
 * Stessa struttura di getPrenotazioniRicevute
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
 * Aggiorna lo stato di una prenotazione (usato dal fornitore)
 * API: PUT /api/Prenotazione/AggiornaStatoPrenotazione
 *   ?codPrenotazione=...&nuovoStato=...&controProposta=...
 * nuovoStato: 0 = In attesa, 1 = Confermata, 2 = Annullata
 * controProposta: datetime ISO (opzionale, solo per controproposta)
 */
export const aggiornaStatoPrenotazione = async ({ codPrenotazione, nuovoStato, controProposta = null }) => {
  const params = new URLSearchParams({ codPrenotazione, nuovoStato });
  if (controProposta) params.append("controProposta", controProposta);
  const response = await fetch(
    `${BASE_URL}/api/Prenotazione/AggiornaStatoPrenotazione?${params.toString()}`,
    { method: "PUT", headers: getAuthHeader() }
  );
  if (!response.ok) throw new Error("Errore durante l'aggiornamento della prenotazione.");
  return true;
};

// Mantenuta per retrocompatibilità (vecchio nome)
export const getPrenotazioniFornitore = getPrenotazioniRicevute;
