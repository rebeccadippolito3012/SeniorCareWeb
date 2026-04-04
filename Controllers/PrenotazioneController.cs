// Importa il supporto per gestire autorizzazione e autenticazione
using Microsoft.AspNetCore.Authorization;

// Importa gli strumenti per creare controller API in ASP.NET Core
using Microsoft.AspNetCore.Mvc;

// Importa il supporto per usare parametri SQL Server
using Microsoft.Data.SqlClient;

// Importa Entity Framework Core per interrogare e modificare il database
using Microsoft.EntityFrameworkCore;

// Importa le funzionalità base di .NET
using System;

// Importa il supporto per le collezioni generiche, ad esempio IEnumerable<T>
using System.Collections.Generic;

// Importa funzionalità per la gestione della cultura e formati locali
using System.Globalization;

// Importa il supporto per leggere i claim contenuti nel token JWT
using System.Security.Claims;

// Importa il supporto alla programmazione asincrona con Task
using System.Threading.Tasks;

// Importa i modelli dell'applicazione
using WebApplicationSenioCare.Models;

// Importa i DTO usati per trasferire dati tra backend e client
using WebApplicationSenioCare.ModelsDto;

// Definisce il namespace che contiene i controller dell'applicazione
namespace WebApplicationSenioCare.Controllers
{
    // Imposta la rotta base del controller: api/Prenotazione
    [Route("api/[controller]")]

    // Indica che questa classe è un controller API
    [ApiController]

    // Definisce la classe PrenotazioneController che eredita da ControllerBase
    public class PrenotazioneController : ControllerBase
    {
        // Campo privato readonly che rappresenta il contesto del database
        private readonly SeniorCareContext _context;

        // Costruttore del controller: riceve il contesto tramite dependency injection
        public PrenotazioneController(SeniorCareContext context)
        {
            // Assegna il contesto ricevuto al campo privato
            _context = context;
        }

        /**
         * Questo metodo restituisce le prenotazioni di un singolo fornitore
         * Le prenotazioni si possono filtrare secondo i parametri opzionali - nome servizio o stato
         */

        // Definisce una rotta GET: api/Prenotazione/GetPrenotazioniRicevute
        [HttpGet("GetPrenotazioniRicevute")]

        // Richiede che l'utente sia autenticato per accedere a questo endpoint
        [Authorize]

        // Metodo asincrono che restituisce una lista di prenotazioni ricevute da un fornitore
        public async Task<ActionResult<IEnumerable<PrenotazioneFornitoreDto>>> GetPrenotazioniRicevute([FromQuery] string? nomeServizio = null, [FromQuery] byte? statoPrenotazione = null)
        {
            // Recupera il codice fiscale del fornitore dal claim NameIdentifier del token JWT
            var codiceFiscaleFornitore = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            // Riga usata in fase di test per assegnare manualmente un codice fiscale
            //var codiceFiscaleFornitore = "BNCLCU85M01H501Z";  prova hard coded

            // Se il claim non è presente nel token, restituisce errore 401 Unauthorized
            if (codiceFiscaleFornitore == null)
                return Unauthorized("Claim utente non trovato nel token.");

            // Crea il parametro SQL per il codice fiscale del fornitore
            var pCf = new SqlParameter("@CodiceFiscaleFornitore", codiceFiscaleFornitore);

            // Crea il parametro SQL per il nome del servizio;
            // se nullo o vuoto, passa DBNull.Value
            var pNome = new SqlParameter("@NomeServizio",
                string.IsNullOrWhiteSpace(nomeServizio) ? (object)DBNull.Value : nomeServizio);

            // Crea il parametro SQL per lo stato della prenotazione;
            // se non valorizzato, passa DBNull.Value
            var pStato = new SqlParameter("@StatoPrenotazione",
                statoPrenotazione.HasValue ? statoPrenotazione.Value : (object)DBNull.Value);

            // Esegue la stored procedure che restituisce le prenotazioni del fornitore
            // filtrabili per nome servizio e stato
            var result = await _context.Database
                .SqlQueryRaw<PrenotazioneFornitoreDto>(
                    "EXEC dbo.sp_PrenotazioniFornitore @CodiceFiscaleFornitore, @NomeServizio, @StatoPrenotazione",
                    pCf, pNome, pStato
                )
                .ToListAsync();

            // Restituisce la lista delle prenotazioni con risposta HTTP 200 OK
            return Ok(result);
        }


        /*
         * Questo metodo aggiorna lo stato della prenotazione.
         * Si inserisce il codice della prenotazione di cui si vuole modificare lo stato e il nuovo stato da settare (0, 1, 2)
         */

        // Definisce una rotta PUT: api/Prenotazione/AggiornaStatoPrenotazione
        [HttpPut("AggiornaStatoPrenotazione")]

        // Richiede che l'utente sia autenticato
        [Authorize]

        // Metodo asincrono che aggiorna lo stato di una prenotazione
        public async Task<ActionResult> AggiornaStatoPrenotazioneif(int codPrenotazione, EnumStatoPrenotazione nuovoStato, DateTime? controProposta)
        {
            // Cerca nel database la prenotazione con il codice specificato
            var prenotazione = await _context.Prenotaziones
                .FirstOrDefaultAsync(p => p.CodPrenotazione == codPrenotazione);

            // Se la prenotazione non esiste, restituisce errore 404 NotFound
            if (prenotazione == null)
                return NotFound("Prenotazione non trovata");

            // Se il fornitore inserisce una controproposta di data
            if (controProposta.HasValue)
            {
                // Salva la controproposta nella prenotazione
                prenotazione.ControProposta = controProposta.Value;

                // Imposta lo stato a InAttesa
                prenotazione.Stato = EnumStatoPrenotazione.InAttesa; // stato 1
            }
            else
            {
                // Se la prenotazione è già in attesa,
                // il nuovo stato è Confermata,
                // ed esiste una controproposta,
                // allora la data di erogazione viene aggiornata con la controproposta
                if (prenotazione.Stato == EnumStatoPrenotazione.InAttesa
                    && nuovoStato == EnumStatoPrenotazione.Confermata
                    && prenotazione.ControProposta != null)
                {
                    // Copia la controproposta nella data effettiva di erogazione
                    prenotazione.DataErogazione = prenotazione.ControProposta.Value;
                }

                // Aggiorna lo stato della prenotazione con il nuovo stato passato
                prenotazione.Stato = nuovoStato;
            }

            // Salva le modifiche effettuate nel database
            await _context.SaveChangesAsync();

            // Restituisce conferma di aggiornamento
            return Ok("Stato prenotazione aggiornato.");
        }

        /*
         * Metodo che restituisce le prenotazioni (vista fornitore) ordinate per data erogazione
         * Il fornitore con questo metodo vedrà le prenotazioni ordinate per data con il nome servizio e i dati principali del cliente che ha effettuato la prenotazione
         */

        // Definisce una rotta GET: api/Prenotazione/OrdinaPrenotazioniByDataFornitore
        [HttpGet("OrdinaPrenotazioniByDataFornitore")]

        // Richiede autenticazione
        [Authorize]

        // Metodo asincrono che restituisce le prenotazioni ordinate per data
        public async Task<ActionResult<IEnumerable<PrenotazioniOrdinateDto>>> OrdinaPrenotazioniByData([FromQuery] string ordine = "ASC")
        {
            // Crea il parametro SQL per l'ordinamento
            var pOrdine = new SqlParameter("@ordine", ordine);

            // Esegue la stored procedure che ordina le prenotazioni del fornitore per data
            var result = await _context.Database
                .SqlQueryRaw<PrenotazioniOrdinateDto>(
                    "EXEC dbo.OrdinaPrenotazioniByDataFornitore @ordine",
                    pOrdine
                )
                .ToListAsync();

            // Restituisce i risultati con risposta HTTP 200 OK
            return Ok(result);
        }


        /***********************    QUI INIZIANO I METODI PER LA PRENOTAZIONE PER L'UTENTE   **********************/

        /**
         * Metodo che permette all'utente di creare una nuova prenotazione
         */

        // Definisce una rotta POST: api/Prenotazione/CreaPrenotazione
        [HttpPost("CreaPrenotazione")]

        // Richiede autenticazione
        [Authorize]

        // Metodo asincrono che crea una nuova prenotazione
        public async Task<ActionResult> CreaPrenotazione([FromBody] CreaPrenotazioneDto dto)
        {
            // Recupera il codice fiscale dell'utente dal token JWT
            var codiceFiscale = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            // Se il claim non è presente, restituisce errore 401 Unauthorized
            if (codiceFiscale == null)
                return Unauthorized("Claim utente non trovato nel token.");

            // Crea il parametro SQL per la data di erogazione richiesta
            var pData = new SqlParameter("@dataErogazione", dto.DataErogazione);

            // Crea il parametro SQL per l'indirizzo di erogazione
            var pIndirizzo = new SqlParameter("@indirizzoErogazione", dto.IndirizzoErogazione);

            // Crea il parametro SQL per l'email del familiare
            var pEmailFamiliare = new SqlParameter("@emailFamiliare", dto.EmailFamiliare);

            // Crea il parametro SQL per il codice del servizio
            var pServizio = new SqlParameter("@codServizio", dto.CodServizio);

            // Crea il parametro SQL per il codice fiscale dell'utente autenticato
            var pCf = new SqlParameter("@codiceFiscale", codiceFiscale);

            // Crea il parametro SQL per il codice fiscale del fornitore
            var pCfFornitore = new SqlParameter("@codiceFiscaleFornitore", dto.CodiceFiscaleFornitore);

            // Esegue la stored procedure che inserisce una nuova prenotazione nel database
            await _context.Database.ExecuteSqlRawAsync(
                "EXEC dbo.CreaPrenotazione @dataErogazione, @indirizzoErogazione, @emailFamiliare, @codServizio, @codiceFiscale, @codiceFiscaleFornitore",
                pData, pIndirizzo, pEmailFamiliare, pServizio, pCf, pCfFornitore
            );

            // Restituisce messaggio di conferma
            return Ok("Prenotazione creata con successo.");
        }

        /*
         * Questo metodo restituisce le prenotazioni effettuate dall'utente
         * Serve all'utente per visualizzare tutte le sue prenotazioni
         * Il metodo restituisce i dati delle prenotazioni, i dati del servizio, i dati del fornitore del servizio
         */

        // Definisce una rotta GET: api/Prenotazione/GetPrenotazioniEffettuateUtente
        [HttpGet("GetPrenotazioniEffettuateUtente")]

        // Richiede autenticazione
        [Authorize]

        // Metodo asincrono che restituisce le prenotazioni effettuate dall'utente
        public async Task<ActionResult<IEnumerable<PrenotazioniUtenteDto>>> GetPrenotazioniUtente([FromQuery] string? nomeServizio = null)
        {
            // Recupera il codice fiscale dell'utente dal token JWT
            var codiceFiscaleUtente = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            // Se il claim non esiste, restituisce errore 401 Unauthorized
            if (codiceFiscaleUtente == null)
                return Unauthorized("Claim utente non trovato nel token.");

            // Crea il parametro SQL per il codice fiscale utente
            var pCf = new SqlParameter("@CodiceFiscaleUtente", codiceFiscaleUtente);

            // Crea il parametro SQL per il nome del servizio;
            // se nullo o vuoto, passa DBNull.Value
            var pNomeServizio = new SqlParameter("@NomeServizio",
                string.IsNullOrWhiteSpace(nomeServizio) ? (object)DBNull.Value : nomeServizio);

            // Esegue la stored procedure che restituisce le prenotazioni dell'utente
            // eventualmente filtrate per nome servizio
            var result = await _context.Database
                .SqlQueryRaw<PrenotazioniUtenteDto>(
                    "EXEC dbo.GetPrenotazioniUtenteByNome @CodiceFiscaleUtente, @NomeServizio",
                    pCf, pNomeServizio
                )
                .ToListAsync();

            // Restituisce i risultati con HTTP 200 OK
            return Ok(result);
        }

        /*
         * Metodo che restituisce le prenotazioni effettuate da un utente ordinate (Asc o desc) (view utente)
         */

        // Definisce una rotta GET: api/Prenotazione/OrdinaPrenotazioniUtente
        [HttpGet("OrdinaPrenotazioniUtente")]

        // Richiede autenticazione
        [Authorize]

        // Metodo asincrono che restituisce le prenotazioni dell'utente ordinate per data
        public async Task<ActionResult<IEnumerable<PrenotazioniUtenteDto>>> OrdinaPrenotazioniUtente([FromQuery] string? ordine = "ASC")
        {
            // Recupera il codice fiscale dell'utente dal token JWT
            var codiceFiscaleUtente = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            // Se il claim non esiste, restituisce errore 401 Unauthorized
            if (codiceFiscaleUtente == null)
                return Unauthorized("Claim utente non trovato nel token.");

            // Crea il parametro SQL per il codice fiscale dell'utente
            var pCf = new SqlParameter("@CodiceFiscaleUtente", codiceFiscaleUtente);

            // Crea il parametro SQL per l'ordine;
            // se nullo o vuoto, usa "ASC"
            var pOrdine = new SqlParameter("@Ordine",
                string.IsNullOrWhiteSpace(ordine) ? "ASC" : ordine);

            // Esegue la stored procedure che ordina le prenotazioni dell'utente per data
            var result = await _context.Database
                .SqlQueryRaw<PrenotazioniUtenteDto>(
                    "EXEC dbo.OrdinaPrenotazioniUtenteByData @CodiceFiscaleUtente, @Ordine",
                    pCf, pOrdine
                )
                .ToListAsync();

            // Restituisce i risultati con HTTP 200 OK
            return Ok(result);
        }




    }
}