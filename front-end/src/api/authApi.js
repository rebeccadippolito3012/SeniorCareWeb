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
const getAuthHeader = () => {
  // Prendiamo il token salvato nel sessionStorage dopo il login
  const token = sessionStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    // Se il token esiste lo aggiungiamo nell'header Authorization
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
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error("Credenziali errate. Riprova.");
  }

  // Il backend manda { token: "eyJhb..." }
  const data = await response.json();

  // Salviamo il token — si svuota alla chiusura del browser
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

  // Il backend restituisce "true" o "false" come testo semplice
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
      headers: getAuthHeader(),
    });
  } catch {
    // Anche se il backend fallisce, facciamo logout lato frontend
  } finally {
    // Rimuoviamo sempre token e flag dal sessionStorage
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("loggato");
    // Torniamo alla pagina di benvenuto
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

  // Il backend restituisce un array — prendiamo il primo elemento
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
    headers: getAuthHeader(),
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
// FUNZIONE: ricercaServizi
// Cerca servizi per NOME o per CATEGORIA
// L'utente scrive nella barra di ricerca della Navbar
// e questa funzione manda il testo al backend
// API: GET /api/Gestione/RicercaNomeCategoria?testoRicerca=...
// Restituisce array di servizi con questi campi:
// { codServizio, nomeServizio, descrizione, categoria,
//   cittaErogazione, tariffaBase, durataStimata,
//   nomeFornitore, cognomeFornitore, emailFornitore, telefonoFornitore }
// ─────────────────────────────────────────────────────────
export const ricercaServizi = async (testoRicerca) => {
  // encodeURIComponent converte caratteri speciali per l'URL
  // Es: "badante Roma" diventa "badante%20Roma"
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

  // Restituisce array di servizi trovati
  const data = await response.json();
  return data;
};
