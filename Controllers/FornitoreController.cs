// Importa i namespace necessari per creare controller API con ASP.NET Core MVC
using Microsoft.AspNetCore.Mvc;

// Importa il supporto per usare parametri SQL Server
using Microsoft.Data.SqlClient;

// Importa Entity Framework Core per accesso al database e query async
using Microsoft.EntityFrameworkCore;

// Importa funzionalità base di .NET
using System;

// Importa LINQ, utile per metodi come FirstOrDefault()
using System.Linq;

// Importa il supporto per leggere i claim dell'utente autenticato
using System.Security.Claims;

// Importa il supporto ai metodi asincroni con Task
using System.Threading.Tasks;

// Importa i modelli dell'applicazione
using WebApplicationSenioCare.Models;

// Importa i DTO usati per trasferire dati verso il client
using WebApplicationSenioCare.ModelsDto;

// Definisce il namespace del controller
namespace WebApplicationSenioCare.Controllers
{
    // Imposta il routing del controller: api/Fornitore
    [Route("api/[controller]")]

    // Indica che questo controller è un controller API
    [ApiController]

    // Definisce la classe FornitoreController che eredita da ControllerBase
    public class FornitoreController : ControllerBase
    {
        // Campo privato readonly che contiene il contesto del database
        private readonly SeniorCareContext _context;

        // Costruttore del controller: riceve il contesto tramite dependency injection
        public FornitoreController(SeniorCareContext context)
        {
            // Assegna il contesto ricevuto al campo privato
            _context = context;
        }

        /**
         * Verifica se un utente (codice fiscale) è anche un fornitore.
         * Ritorna true/false.
         */

        // Definisce una rotta GET: api/Fornitore/IsUtenteFornitore/
        [HttpGet("IsUtenteFornitore/")]

        // Metodo asincrono che restituisce un ActionResult contenente un bool
        public async Task<ActionResult<bool>> IsUtenteFornitore()
        {
            // Recupera il codice fiscale dal claim NameIdentifier del JWT dell'utente autenticato
            var codiceFiscale = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            // Se il codice fiscale è nullo, vuoto o composto da spazi, ritorna errore 400 BadRequest
            if (string.IsNullOrWhiteSpace(codiceFiscale))
                return BadRequest("Codice fiscale mancante.");

            // Rimuove eventuali spazi iniziali e finali
            codiceFiscale = codiceFiscale.Trim();

            // Controlla che il codice fiscale abbia esattamente 16 caratteri
            if (codiceFiscale.Length != 16)
                return BadRequest("Codice fiscale non valido (deve essere 16 caratteri).");

            // Crea un parametro SQL da passare in modo sicuro alla stored procedure
            var pCF = new SqlParameter("@CodiceFiscale", codiceFiscale);

            // Esegue la stored procedure dbo.IsUtenteFornitore passando il codice fiscale
            // Il risultato viene mappato nel DTO IsFornitoreDto e trasformato in lista
            var res = await _context.Database
                .SqlQueryRaw<IsFornitoreDto>(
                    "EXEC dbo.IsUtenteFornitore @CodiceFiscale",
                    pCF
                )
                .ToListAsync();

            // La stored procedure restituisce sempre una riga con la proprietà IsFornitore di tipo BIT
            // Se non trova nulla, restituisce false come valore di default
            return Ok(res.FirstOrDefault()?.IsFornitore ?? false);
        }

        /**
         * Ritorna tutti i dati del fornitore (con anagrafica utente) dato un codice fiscale
         */

        // Definisce una rotta GET: api/Fornitore/DettaglioFornitore/
        [HttpGet("DettaglioFornitore/")]

        // Metodo asincrono che restituisce un ActionResult contenente un FornitoreDto
        public async Task<ActionResult<FornitoreDto>> GetFornitoreDettaglio()
        {
            // Recupera il codice fiscale dal claim NameIdentifier del JWT dell'utente autenticato
            var codiceFiscale = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            // Se il codice fiscale è nullo, vuoto o composto da spazi, ritorna errore 400 BadRequest
            if (string.IsNullOrWhiteSpace(codiceFiscale))
                return BadRequest("Codice fiscale mancante.");

            // Rimuove eventuali spazi iniziali e finali
            codiceFiscale = codiceFiscale.Trim();

            // Controlla che il codice fiscale abbia esattamente 16 caratteri
            if (codiceFiscale.Length != 16)
                return BadRequest("Codice fiscale non valido (deve essere 16 caratteri).");

            // Crea un parametro SQL da passare in modo sicuro alla stored procedure
            var pCF = new SqlParameter("@CodiceFiscale", codiceFiscale);

            // Esegue la stored procedure dbo.GetFornitoreDettaglioByCodiceFiscale
            // Il risultato viene mappato nel DTO FornitoreDto e trasformato in lista
            var risultato = await _context.Database
                .SqlQueryRaw<FornitoreDto>(
                    "EXEC dbo.GetFornitoreDettaglioByCodiceFiscale @CodiceFiscale",
                    pCF
                )
                .ToListAsync();

            // Prende il primo elemento della lista, oppure null se la lista è vuota
            var fornitore = risultato.FirstOrDefault();

            // Se non esiste alcun fornitore corrispondente, restituisce errore 404 NotFound
            if (fornitore == null)
                return NotFound("Fornitore non trovato.");

            // Restituisce 200 OK con i dati del fornitore
            return Ok(fornitore);
        }

        // Righe vuote lasciate per eventuali futuri metodi del controller
    }
}