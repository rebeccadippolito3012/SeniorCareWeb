using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Data;
using System.Security.Claims;
using System.Threading.Tasks;
using WebApplicationSenioCare.Models;
using WebApplicationSenioCare.ModelsDto;

namespace WebApplicationSenioCare.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ServizioController : ControllerBase
    {
        private readonly SeniorCareContext _context;

        public ServizioController(SeniorCareContext context)
        {
            _context = context;
        }

        /**
         * Visualizza i dati di un singolo servizio (no dati fornitore) dato in input un codice servizio
         */
        [HttpGet("Dettaglio/{codServizio}")]
        public async Task<ActionResult<ServizioDto>> GetServizioByCodiceServizio(int codServizio)
        {
            var codServizioParam = new SqlParameter(
                "@CodServizio",
                codServizio
            );

            var servizio = _context.Database
                .SqlQueryRaw<ServizioDto>("EXEC dbo.GetServizioByCodiceServizio @CodServizio",codServizioParam)
                .AsEnumerable()
                .FirstOrDefault();

            if (servizio == null)
            {
                return NotFound("Servizio non trovato.");
            }

            return Ok(servizio);
        }

         /**
         * Permette di effettuare un ordinamento dei servizi 
         * L'ordinamento può essere effettuato inserendo parametri opzionali come: tariffa, categoria, durata
         * In Output vengono restituiti i servizi senza dati fornitori
         * @ordinaPer: accetta parametri come : 'codice' | 'categoria' | 'tariffa' | 'durata'
         * @Direzione: accetta parametri come: |ASC | DESC
         */
        [HttpGet("ServiziOrdinatiFornitore")]
        public async Task<ActionResult<IEnumerable<ServizioDto>>> GetServiziOrdinati(
            [FromQuery] string ordinaPer = "tariffa",
            [FromQuery] string direzione = "ASC"
        )
        {
            ordinaPer = ordinaPer.Trim().ToLower();
            direzione = direzione.Trim().ToUpper();

            if (ordinaPer != "tariffa" &&
                ordinaPer != "categoria" &&
                ordinaPer != "durata" &&
                ordinaPer != "codice")
            {
                return BadRequest("ordinaPer deve essere: codice | tariffa | categoria | durata");
            }

            if (direzione != "ASC" && direzione != "DESC")
            {
                return BadRequest("direzione deve essere: ASC | DESC");
            }

            var ordinaPerParam = new SqlParameter("@OrdinaPer", ordinaPer);
            var direzioneParam = new SqlParameter("@Direzione", direzione);

            var risultati = await _context.Database
                .SqlQueryRaw<ServizioDto>(
                    "EXEC dbo.GetServiziOrderByCodiceCategoriaTariffaDurataFornitore @OrdinaPer, @Direzione",
                    ordinaPerParam,
                    direzioneParam
                )
                .ToListAsync();

            return Ok(risultati);
        }

        /**
         * Questo metodo permette di modificare i dati di un singolo servizio.
         * In input codServizio da modificare
         */
        [HttpPut("Update/{codServizio}")]
        public async Task<IActionResult> UpdateServizio(int codServizio, [FromBody] UpdateServizioDto dto)
        {
            if (dto == null)
                return BadRequest("Body mancante.");

            // Parametri: se null -> DBNull.Value (così la SP riceve NULL e COALESCE non cambia il campo)
            var pCod = new SqlParameter("@CodServizio", codServizio);

            var pNome = new SqlParameter("@Nome", (object?)dto.Nome ?? DBNull.Value);
            var pDesc = new SqlParameter("@Descrizione", (object?)dto.Descrizione ?? DBNull.Value);
            var pCat = new SqlParameter("@Categoria", (object?)dto.Categoria ?? DBNull.Value);
            var pCit = new SqlParameter("@Citta", (object?)dto.Citta ?? DBNull.Value);

            var pTar = new SqlParameter("@TariffaBase", (object?)dto.TariffaBase ?? DBNull.Value)
            {
                Precision = 10,
                Scale = 2
            };

            var pDur = new SqlParameter("@DurataStimata", (object?)dto.DurataStimata ?? DBNull.Value);

            var rows = await _context.Database.ExecuteSqlRawAsync(
                "EXEC dbo.UpdateServizio @CodServizio, @Nome, @Descrizione, @Categoria, @Citta, @TariffaBase, @DurataStimata",
                pCod, pNome, pDesc, pCat, pCit, pTar, pDur
            );

            // rows può essere 0 se il codice non esiste 
            if (rows == 0)
                return NotFound("Servizio non trovato o nessuna modifica applicata.");

            return NoContent(); // 204
        }

        /**
         * Questo metodo permette di  inserire un nuovo servizio nel db
         */
        [HttpPost("Inserisci")]
        public async Task<IActionResult> InserisciServizio([FromBody] UpdateServizioDto dto)
        {
            if (dto == null)
                return BadRequest("Body mancante.");

            // Validazioni: InserisciServizio richiede tutti i campi
            if (string.IsNullOrWhiteSpace(dto.Nome) ||
                string.IsNullOrWhiteSpace(dto.Descrizione) ||
                string.IsNullOrWhiteSpace(dto.Categoria) ||
                string.IsNullOrWhiteSpace(dto.Citta) ||
                dto.TariffaBase is null ||
                dto.DurataStimata is null)
            {
                return BadRequest("Per inserire un servizio sono obbligatori: Nome, Descrizione, Categoria, Citta, TariffaBase, DurataStimata.");
            }

            var pNome = new SqlParameter("@Nome", dto.Nome!);
            var pDesc = new SqlParameter("@Descrizione", dto.Descrizione!);
            var pCat = new SqlParameter("@Categoria", dto.Categoria!);
            var pCit = new SqlParameter("@Citta", dto.Citta!);

            var pTar = new SqlParameter("@TariffaBase", dto.TariffaBase.Value)
            {
                Precision = 10,
                Scale = 2
            };

            var pDur = new SqlParameter("@DurataStimata", dto.DurataStimata.Value);

            var pCodOut = new SqlParameter("@CodServizio", SqlDbType.Int)
            {
                Direction = ParameterDirection.Output
            };

            await _context.Database.ExecuteSqlRawAsync(
                "EXEC dbo.InserisciServizio @Nome, @Descrizione, @Categoria, @Citta, @TariffaBase, @DurataStimata, @CodServizio OUTPUT",
                pNome, pDesc, pCat, pCit, pTar, pDur, pCodOut
            );

            var nuovoCodServizio = (int)pCodOut.Value;

            // Recupera il codiceFiscale del fornitore dal JWT
            var codiceFiscale = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrWhiteSpace(codiceFiscale))
                return Unauthorized("Fornitore non identificato.");

            // Inserisce il collegamento in Gestione
            var pCF = new SqlParameter("@CodiceFiscale", codiceFiscale.Trim());
            var pCodG = new SqlParameter("@CodServizio", nuovoCodServizio);

            await _context.Database.ExecuteSqlRawAsync(
                "INSERT INTO Gestione (codiceFiscaleFornitore, codServizio) VALUES (@CodiceFiscale, @CodServizio)",
                pCF, pCodG
            );

            // (opzionale) ritorna anche il dettaglio usando la tua SP già esistente
            var pCod = new SqlParameter("@CodServizio", nuovoCodServizio);

            var servizioCreato = _context.Database
                .SqlQueryRaw<ServizioDto>("EXEC dbo.GetServizioByCodiceServizio @CodServizio", pCod)
                .AsEnumerable()
                .FirstOrDefault();

            return CreatedAtAction(
                nameof(GetServizioByCodiceServizio),
                new { codServizio = nuovoCodServizio },
                servizioCreato
            );
        }



}
}