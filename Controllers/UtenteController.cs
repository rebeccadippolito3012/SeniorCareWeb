// Importa il supporto per l'autorizzazione tramite attributi come [Authorize]
using Microsoft.AspNetCore.Authorization;

// Importa classi utili per la gestione delle richieste HTTP
using Microsoft.AspNetCore.Http;

// Importa gli strumenti per creare controller API in ASP.NET Core
using Microsoft.AspNetCore.Mvc;

// Importa il supporto per usare parametri SQL Server
using Microsoft.Data.SqlClient;

// Importa Entity Framework Core per eseguire query e comandi sul database
using Microsoft.EntityFrameworkCore;

// Importa le funzionalità base di .NET
using System;

// Importa il supporto per collezioni generiche come IEnumerable<T>
using System.Collections.Generic;

// Importa LINQ, utile per operazioni su collezioni
using System.Linq;

// Importa il supporto per leggere i claim presenti nel token JWT
using System.Security.Claims;

// Importa il supporto alla programmazione asincrona con Task
using System.Threading.Tasks;

// Importa i modelli dell'applicazione
using WebApplicationSenioCare.Models;

// Importa i DTO usati per trasferire dati tra backend e client
using WebApplicationSenioCare.ModelsDto;

// Importa di nuovo System.Security.Claims
// Questa riga è duplicata e può essere rimossa
using System.Security.Claims;

// Definisce il namespace che contiene i controller dell'applicazione
namespace WebApplicationSenioCare.Controllers
{
    // Imposta la rotta base del controller: api/Utente
    [Route("api/[controller]")]

    // Indica che questa classe è un controller API
    [ApiController]

    // Definisce la classe UtenteController che eredita da ControllerBase
    public class UtenteController : ControllerBase
    {
        // Campo privato readonly che contiene il contesto del database
        private readonly SeniorCareContext _context;

        // Costruttore del controller: riceve il contesto tramite dependency injection
        public UtenteController(SeniorCareContext context)
        {
            // Assegna il contesto ricevuto al campo privato
            _context = context;
        }


        /*
         * Questo metodo recupera il codiceFiscale (userID) dal JWT dell'utente loggato
         * Grazie a userId effettua la query richiamando la stored procedure e lo passa come parametro. Permettendo di visualizzare solo i dati dell'utente loggato
         */

        // Definisce una rotta GET: api/Utente/GetUser
        [HttpGet("GetUser")]

        // Richiede che l'utente sia autenticato
        [Authorize]

        // Metodo asincrono che restituisce i dati dell'utente loggato
        public async Task<ActionResult<IEnumerable<UtenteDto>>> GetUser()
        {
            // Recupera il claim NameIdentifier dal token JWT dell'utente autenticato
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            // Se il claim non è presente, restituisce errore 401 Unauthorized
            if (userId == null)
                return Unauthorized("Claim utente non trovato nel token.");

            // Crea il parametro SQL con il codice fiscale dell'utente
            var userIdparam = new SqlParameter("@CodiceFiscale", userId);

            // Esegue la stored procedure GetUtente passando il codice fiscale
            // e converte il risultato in una lista di UtenteDto
            var user = await _context.Database
                .SqlQueryRaw<UtenteDto>("EXEC GetUtente @CodiceFiscale", userIdparam)
                .ToListAsync();

            // Restituisce i dati trovati
            return user;
        }

        /*
         * Questo metodo permette di modificare i campi di un utente/fornitore
         * In particolare Indirizzo, cittaResidenza o telefono.
         */

        // Definisce una rotta PUT: api/Utente/UpdateProfilo
        [HttpPut("UpdateProfilo")]

        // Richiede che l'utente sia autenticato
        [Authorize]

        // Metodo asincrono che aggiorna i dati del profilo dell'utente loggato
        public async Task<ActionResult> UpdateProfilo([FromBody] UpdateProfiloUtenteDto dto)
        {
            // Recupera il codice fiscale dell'utente loggato dal token JWT
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            // Se il claim non è presente, restituisce errore 401 Unauthorized
            if (userId == null)
                return Unauthorized("Claim utente non trovato nel token.");

            // Crea il parametro SQL per il codice fiscale
            var codiceFiscaleParam = new SqlParameter("@CodiceFiscale", userId);

            // Crea il parametro SQL per l'indirizzo; se null passa DBNull.Value
            var indirizzoParam = new SqlParameter("@Indirizzo", (object?)dto.Indirizzo ?? DBNull.Value);

            // Crea il parametro SQL per la città di residenza; se null passa DBNull.Value
            var cittaParam = new SqlParameter("@CittaResidenza", (object?)dto.CittaResidenza ?? DBNull.Value);

            // Crea il parametro SQL per il telefono; se null passa DBNull.Value
            var telefonoParam = new SqlParameter("@Telefono", (object?)dto.Telefono ?? DBNull.Value);

            // Esegue la stored procedure che aggiorna il profilo dell'utente
            await _context.Database.ExecuteSqlRawAsync(
                "EXEC UpdateProfiloUtente @CodiceFiscale, @Indirizzo, @CittaResidenza, @Telefono",
                codiceFiscaleParam, indirizzoParam, cittaParam, telefonoParam
            );

            // Restituisce un messaggio di conferma
            return Ok("Profilo aggiornato con successo.");
        }




    }

}