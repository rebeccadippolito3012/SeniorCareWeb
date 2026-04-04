// Importa gli strumenti necessari per creare controller API in ASP.NET Core
using Microsoft.AspNetCore.Mvc;

// Importa il supporto per usare parametri SQL Server
using Microsoft.Data.SqlClient;

// Importa Entity Framework Core per accedere al database
using Microsoft.EntityFrameworkCore;

// Importa le funzionalità base di .NET
using System;

// Importa il supporto per collezioni generiche come IEnumerable<T>
using System.Collections.Generic;

// Importa i tipi per gestire dati e parametri SQL, come SqlDbType e ParameterDirection
using System.Data;

// Importa il supporto per leggere i claim dell'utente autenticato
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
    // Imposta la rotta base del controller: api/Servizio
    [Route("api/[controller]")]

    // Indica che questa classe è un controller API
    [ApiController]

    // Definisce la classe ServizioController che eredita da ControllerBase
    public class ServizioController : ControllerBase
    {
        // Campo privato readonly che rappresenta il contesto del database
        private readonly SeniorCareContext _context;

        // Costruttore del controller: riceve il contesto tramite dependency injection
        public ServizioController(SeniorCareContext context)
        {
            // Assegna il contesto ricevuto al campo privato
            _context = context;
        }

        /**
         * Visualizza i dati di un singolo servizio (no dati fornitore) dato in input un codice servizio
         */

        // Definisce una rotta GET: api/Servizio/Dettaglio/{codServizio}
        [HttpGet("Dettaglio/{codServizio}")]

        // Metodo asincrono che restituisce il dettaglio di un servizio dato il suo codice
        public async Task<ActionResult<ServizioDto>> GetServizioByCodiceServizio(int codServizio)
        {
            // Crea il parametro SQL contenente il codice del servizio
            var codServizioParam = new SqlParameter(
                "@CodServizio",
                codServizio
            );

            // Esegue la stored procedure che restituisce il servizio con il codice specificato
            var servizio = _context.Database
                .SqlQueryRaw<ServizioDto>("EXEC dbo.GetServizioByCodiceServizio @CodServizio", codServizioParam)

                // Converte il risultato in enumerazione
                .AsEnumerable()

                // Prende il primo elemento trovato oppure null se non esiste
                .FirstOrDefault();

            // Se il servizio non è stato trovato, restituisce errore 404 NotFound
            if (servizio == null)
            {
                return NotFound("Servizio non trovato.");
            }

            // Restituisce il servizio con risposta HTTP 200 OK
            return Ok(servizio);
        }

        /**
        * Permette di effettuare un ordinamento dei servizi 
        * L'ordinamento può essere effettuato inserendo parametri opzionali come: tariffa, categoria, durata
        * In Output vengono restituiti i servizi senza dati fornitori
        * @ordinaPer: accetta parametri come : 'codice' | 'categoria' | 'tariffa' | 'durata'
        * @Direzione: accetta parametri come: |ASC | DESC
        */

        // Definisce una rotta GET: api/Servizio/ServiziOrdinatiFornitore
        [HttpGet("ServiziOrdinatiFornitore")]

        // Metodo asincrono che restituisce la lista dei servizi ordinati
        public async Task<ActionResult<IEnumerable<ServizioDto>>> GetServiziOrdinati(
            // Parametro opzionale letto dalla query string con valore di default "tariffa"
            [FromQuery] string ordinaPer = "tariffa",

            // Parametro opzionale letto dalla query string con valore di default "ASC"
            [FromQuery] string direzione = "ASC"
        )
        {
            // Rimuove eventuali spazi e converte in minuscolo il campo di ordinamento
            ordinaPer = ordinaPer.Trim().ToLower();

            // Rimuove eventuali spazi e converte in maiuscolo la direzione
            direzione = direzione.Trim().ToUpper();

            // Controlla che il campo di ordinamento sia uno di quelli ammessi
            if (ordinaPer != "tariffa" &&
                ordinaPer != "categoria" &&
                ordinaPer != "durata" &&
                ordinaPer != "codice")
            {
                // Se non valido, restituisce errore 400 BadRequest
                return BadRequest("ordinaPer deve essere: codice | tariffa | categoria | durata");
            }

            // Controlla che la direzione sia ASC oppure DESC
            if (direzione != "ASC" && direzione != "DESC")
            {
                // Se non valida, restituisce errore 400 BadRequest
                return BadRequest("direzione deve essere: ASC | DESC");
            }

            // Crea il parametro SQL per il campo di ordinamento
            var ordinaPerParam = new SqlParameter("@OrdinaPer", ordinaPer);

            // Crea il parametro SQL per la direzione di ordinamento
            var direzioneParam = new SqlParameter("@Direzione", direzione);

            // Esegue la stored procedure che restituisce i servizi ordinati
            var risultati = await _context.Database
                .SqlQueryRaw<ServizioDto>(
                    "EXEC dbo.GetServiziOrderByCodiceCategoriaTariffaDurataFornitore @OrdinaPer, @Direzione",
                    ordinaPerParam,
                    direzioneParam
                )
                .ToListAsync();

            // Restituisce la lista ordinata con risposta HTTP 200 OK
            return Ok(risultati);
        }

        /**
         * Questo metodo permette di modificare i dati di un singolo servizio.
         * In input codServizio da modificare
         */

        // Definisce una rotta PUT: api/Servizio/Update/{codServizio}
        [HttpPut("Update/{codServizio}")]

        // Metodo asincrono che aggiorna i dati di un servizio esistente
        public async Task<IActionResult> UpdateServizio(int codServizio, [FromBody] UpdateServizioDto dto)
        {
            // Controlla se il body della richiesta è assente
            if (dto == null)
                return BadRequest("Body mancante.");

            // Crea il parametro SQL con il codice del servizio da aggiornare
            var pCod = new SqlParameter("@CodServizio", codServizio);

            // Crea il parametro SQL per il nome; se null passa DBNull.Value
            var pNome = new SqlParameter("@Nome", (object?)dto.Nome ?? DBNull.Value);

            // Crea il parametro SQL per la descrizione; se null passa DBNull.Value
            var pDesc = new SqlParameter("@Descrizione", (object?)dto.Descrizione ?? DBNull.Value);

            // Crea il parametro SQL per la categoria; se null passa DBNull.Value
            var pCat = new SqlParameter("@Categoria", (object?)dto.Categoria ?? DBNull.Value);

            // Crea il parametro SQL per la città; se null passa DBNull.Value
            var pCit = new SqlParameter("@Citta", (object?)dto.Citta ?? DBNull.Value);

            // Crea il parametro SQL per la tariffa base; se null passa DBNull.Value
            var pTar = new SqlParameter("@TariffaBase", (object?)dto.TariffaBase ?? DBNull.Value)
            {
                // Imposta la precisione numerica totale
                Precision = 10,

                // Imposta il numero di cifre decimali
                Scale = 2
            };

            // Crea il parametro SQL per la durata stimata; se null passa DBNull.Value
            var pDur = new SqlParameter("@DurataStimata", (object?)dto.DurataStimata ?? DBNull.Value);

            // Esegue la stored procedure che aggiorna il servizio nel database
            var rows = await _context.Database.ExecuteSqlRawAsync(
                "EXEC dbo.UpdateServizio @CodServizio, @Nome, @Descrizione, @Categoria, @Citta, @TariffaBase, @DurataStimata",
                pCod, pNome, pDesc, pCat, pCit, pTar, pDur
            );

            // Se nessuna riga è stata modificata, il servizio potrebbe non esistere
            if (rows == 0)
                return NotFound("Servizio non trovato o nessuna modifica applicata.");

            // Restituisce HTTP 204 NoContent se l'aggiornamento è andato a buon fine
            return NoContent(); // 204
        }

        /**
         * Questo metodo permette di  inserire un nuovo servizio nel db
         */

        // Definisce una rotta POST: api/Servizio/Inserisci
        [HttpPost("Inserisci")]

        // Metodo asincrono che inserisce un nuovo servizio nel database
        public async Task<IActionResult> InserisciServizio([FromBody] UpdateServizioDto dto)
        {
            // Controlla se il body della richiesta è assente
            if (dto == null)
                return BadRequest("Body mancante.");

            // Verifica che tutti i campi obbligatori per l'inserimento siano presenti
            if (string.IsNullOrWhiteSpace(dto.Nome) ||
                string.IsNullOrWhiteSpace(dto.Descrizione) ||
                string.IsNullOrWhiteSpace(dto.Categoria) ||
                string.IsNullOrWhiteSpace(dto.Citta) ||
                dto.TariffaBase is null ||
                dto.DurataStimata is null)
            {
                // Se manca almeno un campo obbligatorio, restituisce errore 400 BadRequest
                return BadRequest("Per inserire un servizio sono obbligatori: Nome, Descrizione, Categoria, Citta, TariffaBase, DurataStimata.");
            }

            // Crea il parametro SQL per il nome del servizio
            var pNome = new SqlParameter("@Nome", dto.Nome!);

            // Crea il parametro SQL per la descrizione del servizio
            var pDesc = new SqlParameter("@Descrizione", dto.Descrizione!);

            // Crea il parametro SQL per la categoria del servizio
            var pCat = new SqlParameter("@Categoria", dto.Categoria!);

            // Crea il parametro SQL per la città del servizio
            var pCit = new SqlParameter("@Citta", dto.Citta!);

            // Crea il parametro SQL per la tariffa base
            var pTar = new SqlParameter("@TariffaBase", dto.TariffaBase.Value)
            {
                // Imposta la precisione numerica
                Precision = 10,

                // Imposta il numero di cifre decimali
                Scale = 2
            };

            // Crea il parametro SQL per la durata stimata
            var pDur = new SqlParameter("@DurataStimata", dto.DurataStimata.Value);

            // Crea un parametro di output che conterrà il codice del nuovo servizio inserito
            var pCodOut = new SqlParameter("@CodServizio", SqlDbType.Int)
            {
                // Specifica che il parametro è di output
                Direction = ParameterDirection.Output
            };

            // Esegue la stored procedure che inserisce il nuovo servizio
            await _context.Database.ExecuteSqlRawAsync(
                "EXEC dbo.InserisciServizio @Nome, @Descrizione, @Categoria, @Citta, @TariffaBase, @DurataStimata, @CodServizio OUTPUT",
                pNome, pDesc, pCat, pCit, pTar, pDur, pCodOut
            );

            // Recupera il codice del nuovo servizio generato dal database
            var nuovoCodServizio = (int)pCodOut.Value;

            // Recupera il codice fiscale del fornitore autenticato dal token JWT
            var codiceFiscale = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            // Se il fornitore non è identificabile, restituisce errore 401 Unauthorized
            if (string.IsNullOrWhiteSpace(codiceFiscale))
                return Unauthorized("Fornitore non identificato.");

            // Crea il parametro SQL per il codice fiscale del fornitore
            var pCF = new SqlParameter("@CodiceFiscale", codiceFiscale.Trim());

            // Crea il parametro SQL per il codice del nuovo servizio
            var pCodG = new SqlParameter("@CodServizio", nuovoCodServizio);

            // Inserisce nella tabella Gestione l'associazione tra fornitore e servizio appena creato
            await _context.Database.ExecuteSqlRawAsync(
                "INSERT INTO Gestione (codiceFiscaleFornitore, codServizio) VALUES (@CodiceFiscale, @CodServizio)",
                pCF, pCodG
            );

            // Crea un parametro SQL per recuperare il dettaglio del servizio appena creato
            var pCod = new SqlParameter("@CodServizio", nuovoCodServizio);

            // Esegue la stored procedure per ottenere i dati completi del nuovo servizio
            var servizioCreato = _context.Database
                .SqlQueryRaw<ServizioDto>("EXEC dbo.GetServizioByCodiceServizio @CodServizio", pCod)

                // Converte il risultato in enumerazione
                .AsEnumerable()

                // Prende il primo elemento trovato
                .FirstOrDefault();

            // Restituisce HTTP 201 Created con il riferimento all'endpoint di dettaglio
            return CreatedAtAction(
                nameof(GetServizioByCodiceServizio),
                new { codServizio = nuovoCodServizio },
                servizioCreato
            );
        }



    }
}