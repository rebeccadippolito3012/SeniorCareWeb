// Importa le classi necessarie per gestire richieste e risposte HTTP
using Microsoft.AspNetCore.Http;

// Importa gli strumenti per creare controller API in ASP.NET Core
using Microsoft.AspNetCore.Mvc;

// Importa il supporto per usare parametri SQL Server
using Microsoft.Data.SqlClient;

// Importa Entity Framework Core per accedere al database
using Microsoft.EntityFrameworkCore;

// Importa le funzionalità base di .NET
using System;

// Importa il supporto per le collezioni generiche, come List<T> e IEnumerable<T>
using System.Collections.Generic;

// Importa LINQ, utile per operazioni su collezioni
using System.Linq;

// Importa il supporto alla programmazione asincrona con Task
using System.Threading.Tasks;

// Importa i modelli dell'applicazione
using WebApplicationSenioCare.Models;

// Importa i DTO usati per trasferire dati tra backend e client
using WebApplicationSenioCare.ModelsDto;

// Definisce il namespace in cui si trova il controller
namespace WebApplicationSenioCare.Controllers
{
    // Imposta la rotta base del controller: api/Gestione
    [Route("api/[controller]")]

    // Indica che questa classe è un controller API
    [ApiController]

    // Definisce la classe GestioneController che eredita da ControllerBase
    public class GestioneController : ControllerBase
    {
        // Campo privato readonly che rappresenta il contesto del database
        private readonly SeniorCareContext _context;

        // Costruttore del controller: riceve il contesto tramite dependency injection
        public GestioneController(SeniorCareContext context)
        {
            // Assegna il contesto ricevuto al campo privato
            _context = context;
        }


        /**
         * Questo metodo ritorna tutti i dati della Gestione (dati dei servizi con i loro relativi fornitori)
         */

        // Definisce una rotta GET: api/Gestione/TuttiServiziConFornitori
        [HttpGet("TuttiServiziConFornitori")]

        // Metodo asincrono che restituisce una lista di ServizioFornitoreDto
        public async Task<ActionResult<IEnumerable<ServizioFornitoreDto>>> GetAllServiziConFornitori()
        {
            // Esegue la stored procedure che recupera tutti i servizi con i relativi fornitori
            var risultati = await _context.Database
                .SqlQueryRaw<ServizioFornitoreDto>(
                    "EXEC dbo.GetAllServiziConFornitori"
                )
                .ToListAsync();

            // Restituisce risposta HTTP 200 OK con la lista dei risultati
            return Ok(risultati);
        }

        /*
         * GET: api/Servizio/Ricerca
         * usando la tabella gestione, fa la join dei servizi con i loro fornitori. Visualizza i dati dei servizi e dei loro fornitori
         * Permette la ricerca dei servizi per:
         * - Categoria (opzionale)
         * - Città (opzionale)
         * - Tariffa massima (opzionale)
         *
         * Richiama la stored procedure:
         * dbo.GetServiziByCategoriaCittaTariffa
         */

        // Definisce una rotta GET: api/Gestione/Ricerca
        [HttpGet("Ricerca")]

        // Metodo asincrono che restituisce i servizi filtrati in base ai parametri di query
        public async Task<ActionResult<IEnumerable<ServizioFornitoreDto>>> RicercaServizi(
            // Parametro facoltativo preso dalla query string: categoria
            [FromQuery] string? categoria,

            // Parametro facoltativo preso dalla query string: città
            [FromQuery] string? citta,

            // Parametro facoltativo preso dalla query string: tariffa massima
            [FromQuery] decimal? tariffaMax
        )
        {
            // Crea il parametro SQL per la categoria; se è null passa DBNull.Value
            var categoriaParam = new SqlParameter(
                "@Categoria",
                (object?)categoria ?? DBNull.Value
            );

            // Crea il parametro SQL per la città; se è null passa DBNull.Value
            var cittaParam = new SqlParameter(
                "@Citta",
                (object?)citta ?? DBNull.Value
            );

            // Crea il parametro SQL per la tariffa massima; se è null passa DBNull.Value
            var tariffaParam = new SqlParameter(
                "@TariffaMax",
                (object?)tariffaMax ?? DBNull.Value
            );

            // Esegue la stored procedure con i filtri passati
            var risultati = await _context.Database
                .SqlQueryRaw<ServizioFornitoreDto>(
                    "EXEC dbo.FiltriServiziByCategoriaCittaTariffa @Categoria, @Citta, @TariffaMax",
                    categoriaParam,
                    cittaParam,
                    tariffaParam
                )
                .ToListAsync();

            // Restituisce i risultati trovati con risposta HTTP 200 OK
            return Ok(risultati);
        }

        /**
         * Permette di effettuare un ordinamento dei servizi lato Utente
         * L'ordinamento può essere effettuato inserendo parametri opzionali come: tariffa, categoria, durata
         * In Output vengono restituiti i servizi con i dati dei fornitori
         * @ordinaPer: accetta parametri come : | 'categoria' | 'tariffa' | 'durata'
         * @Direzione: accetta parametri come: |ASC | DESC
         */

        // Definisce una rotta GET: api/Gestione/ServiziOrdinatiUtente
        [HttpGet("ServiziOrdinatiUtente")]

        // Metodo asincrono che restituisce i servizi ordinati secondo i criteri passati
        public async Task<ActionResult<IEnumerable<ServizioFornitoreDto>>> GetServiziOrdinati(
            // Parametro di query con valore di default "tariffa"
            [FromQuery] string ordinaPer = "tariffa",

            // Parametro di query con valore di default "ASC"
            [FromQuery] string direzione = "ASC"
        )
        {
            // Rimuove eventuali spazi e converte il parametro in minuscolo
            ordinaPer = ordinaPer.Trim().ToLower();

            // Rimuove eventuali spazi e converte il parametro in maiuscolo
            direzione = direzione.Trim().ToUpper();

            // Controlla che ordinaPer abbia uno dei valori ammessi
            if (ordinaPer != "tariffa" &&
                ordinaPer != "categoria" &&
                ordinaPer != "durata")
            {
                // Se non valido, restituisce errore 400 BadRequest
                return BadRequest("ordinaPer deve essere: codice | tariffa | categoria | durata");
            }

            // Controlla che direzione sia ASC oppure DESC
            if (direzione != "ASC" && direzione != "DESC")
            {
                // Se non valido, restituisce errore 400 BadRequest
                return BadRequest("direzione deve essere: ASC | DESC");
            }

            // Crea il parametro SQL per il campo di ordinamento
            var ordinaPerParam = new SqlParameter("@OrdinaPer", ordinaPer);

            // Crea il parametro SQL per la direzione di ordinamento
            var direzioneParam = new SqlParameter("@Direzione", direzione);

            // Esegue la stored procedure che ordina i servizi
            var risultati = await _context.Database
                .SqlQueryRaw<ServizioFornitoreDto>(
                    "EXEC dbo.GetServiziOrderByTariffaCategoriaDurataUtente @OrdinaPer, @Direzione",
                    ordinaPerParam,
                    direzioneParam
                )
                .ToListAsync();

            // Restituisce la lista ordinata con risposta HTTP 200 OK
            return Ok(risultati);
        }

        /*
         * Ricerca dei servizi per nome e categoria
         * Ritorna i servizi con i suoi dati e i fornitori con nome cognome email telefono
         */

        // Definisce una rotta GET: api/Gestione/RicercaNomeCategoria
        [HttpGet("RicercaNomeCategoria")]

        // Metodo asincrono che cerca servizi in base a un testo di ricerca
        public async Task<ActionResult<IEnumerable<ServizioFornitoreDto>>> GetServiziByNomeCategoria(
            // Parametro obbligatorio letto dalla query string
            [FromQuery] string testoRicerca
        )
        {
            // Crea il parametro SQL per il testo di ricerca; se nullo passa DBNull.Value
            var testoRicercaParam = new SqlParameter(
                "@TestoRicerca",
                (object?)testoRicerca ?? DBNull.Value
            );

            // Esegue la stored procedure che cerca per nome e categoria
            var risultati = await _context.Database
                .SqlQueryRaw<ServizioFornitoreDto>(
                    "EXEC dbo.RicercaServiziByNomeCategoria @TestoRicerca",
                    testoRicercaParam
                )
                .ToListAsync();

            // Restituisce i risultati con risposta HTTP 200 OK
            return Ok(risultati);
        }

        /**
        * Elimina l'associazione (Gestione) tra un fornitore e un servizio
        * Parametri:
        * - codiceFiscaleFornitore (char(16))
        * - codServizio (int)
        */

        // Definisce una rotta DELETE: api/Gestione/Elimina
        [HttpDelete("Elimina")]

        // Metodo asincrono che elimina una relazione tra fornitore e servizio
        public async Task<IActionResult> EliminaGestione(
            // Parametro letto dalla query string: codice fiscale del fornitore
            [FromQuery] string codiceFiscaleFornitore,

            // Parametro letto dalla query string: codice del servizio
            [FromQuery] int codServizio
        )
        {
            // Controlla che il codice fiscale non sia nullo, vuoto o composto da spazi
            if (string.IsNullOrWhiteSpace(codiceFiscaleFornitore))
                return BadRequest("codiceFiscaleFornitore è obbligatorio.");

            // Rimuove eventuali spazi iniziali e finali
            codiceFiscaleFornitore = codiceFiscaleFornitore.Trim();

            // Controlla che il codice fiscale abbia lunghezza 16
            if (codiceFiscaleFornitore.Length != 16)
                return BadRequest("codiceFiscaleFornitore deve essere lungo 16 caratteri.");

            // Crea il parametro SQL per il codice fiscale del fornitore
            var pCF = new SqlParameter("@CodiceFiscaleFornitore", codiceFiscaleFornitore);

            // Crea il parametro SQL per il codice del servizio
            var pCod = new SqlParameter("@CodServizio", codServizio);

            try
            {
                // Esegue la stored procedure che elimina l'associazione nel database
                await _context.Database.ExecuteSqlRawAsync(
                    "EXEC dbo.DeleteGestione @CodiceFiscaleFornitore, @CodServizio",
                    pCF, pCod
                );

                // Se l'eliminazione va a buon fine, restituisce HTTP 204 NoContent
                return NoContent(); // 204
            }
            // Intercetta l'eccezione SQL con numero 50000, tipica di RAISERROR personalizzati
            catch (SqlException ex) when (ex.Number == 50000) // RAISERROR senza numero specifico => 50000
            {
                // Se la stored procedure segnala che l'associazione non esiste, restituisce 404 NotFound
                return NotFound("Associazione non trovata.");
            }
        }

        /*
         * Questo metodo restituisce tutti i servizi di un fornitore tramite il suo codiceFiscale
         */

        // Definisce una rotta GET con parametro nel percorso:
        // api/Gestione/ServiziByFornitore/{codiceFiscale}
        [HttpGet("ServiziByFornitore/{codiceFiscale}")]

        // Metodo asincrono che restituisce la lista dei servizi di un fornitore
        public async Task<ActionResult<List<ServizioDto>>> GetServiziByFornitore(string codiceFiscale)
        {
            // Controlla che il codice fiscale non sia nullo, vuoto o composto da spazi
            if (string.IsNullOrWhiteSpace(codiceFiscale))
                return BadRequest("Codice fiscale mancante.");

            // Rimuove eventuali spazi iniziali e finali
            codiceFiscale = codiceFiscale.Trim();

            // Controlla che il codice fiscale abbia 16 caratteri
            if (codiceFiscale.Length != 16)
                return BadRequest("Codice fiscale non valido (deve essere 16 caratteri).");

            // Crea il parametro SQL da passare alla stored procedure
            var pCF = new SqlParameter("@CodiceFiscale", codiceFiscale);

            // Esegue la stored procedure che restituisce i servizi associati al fornitore
            var servizi = await _context.Database
                .SqlQueryRaw<ServizioDto>(
                    "EXEC dbo.GetServiziByFornitoreCodiceFiscale @CodiceFiscale",
                    pCF
                )
                .ToListAsync();

            // Se non ci sono servizi, restituisce comunque una lista vuota con HTTP 200 OK
            if (servizi == null || servizi.Count == 0)
                return Ok(new List<ServizioDto>());

            // Restituisce la lista dei servizi trovati
            return Ok(servizi);
        }


    }
}