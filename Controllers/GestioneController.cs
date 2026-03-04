using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using WebApplicationSenioCare.Models;
using WebApplicationSenioCare.ModelsDto;

namespace WebApplicationSenioCare.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GestioneController : ControllerBase
    {
        private readonly SeniorCareContext _context;

        public GestioneController(SeniorCareContext context)
        {
            _context = context;
        }


        /**
         * Questo metodo ritorna tutti i dati della Gestione (dati dei servizi con i loro relativi fornitori)
         */
        [HttpGet("TuttiServiziConFornitori")]
        public async Task<ActionResult<IEnumerable<ServizioFornitoreDto>>> GetAllServiziConFornitori()
        {
            var risultati = await _context.Database
                .SqlQueryRaw<ServizioFornitoreDto>(
                    "EXEC dbo.GetAllServiziConFornitori"
                )
                .ToListAsync();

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
        [HttpGet("Ricerca")]
        public async Task<ActionResult<IEnumerable<ServizioFornitoreDto>>> RicercaServizi(
            [FromQuery] string? categoria,
            [FromQuery] string? citta,
            [FromQuery] decimal? tariffaMax
        )
        {
            var categoriaParam = new SqlParameter(
                "@Categoria",
                (object?)categoria ?? DBNull.Value
            );

            var cittaParam = new SqlParameter(
                "@Citta",
                (object?)citta ?? DBNull.Value
            );

            var tariffaParam = new SqlParameter(
                "@TariffaMax",
                (object?)tariffaMax ?? DBNull.Value
            );

            var risultati = await _context.Database
                .SqlQueryRaw<ServizioFornitoreDto>(
                    "EXEC dbo.FiltriServiziByCategoriaCittaTariffa @Categoria, @Citta, @TariffaMax",
                    categoriaParam,
                    cittaParam,
                    tariffaParam
                )
                .ToListAsync();

            return Ok(risultati);
        }

        /**
         * Permette di effettuare un ordinamento dei servizi lato Utente
         * L'ordinamento può essere effettuato inserendo parametri opzionali come: tariffa, categoria, durata
         * In Output vengono restituiti i servizi con i dati dei fornitori
         * @ordinaPer: accetta parametri come : | 'categoria' | 'tariffa' | 'durata'
         * @Direzione: accetta parametri come: |ASC | DESC
         */
        [HttpGet("ServiziOrdinatiUtente")]
        public async Task<ActionResult<IEnumerable<ServizioFornitoreDto>>> GetServiziOrdinati(
            [FromQuery] string ordinaPer = "tariffa",
            [FromQuery] string direzione = "ASC"
        )
        {
            ordinaPer = ordinaPer.Trim().ToLower();
            direzione = direzione.Trim().ToUpper();

            if (ordinaPer != "tariffa" &&
                ordinaPer != "categoria" &&
                ordinaPer != "durata" )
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
                .SqlQueryRaw<ServizioFornitoreDto>(
                    "EXEC dbo.GetServiziOrderByTariffaCategoriaDurataUtente @OrdinaPer, @Direzione",
                    ordinaPerParam,
                    direzioneParam
                )
                .ToListAsync();

            return Ok(risultati);
        }

        /*
         * Ricerca dei servizi per nome e categoria
         * Ritorna i servizi con i suoi dati e i fornitori con nome cognome email telefono
         */
        [HttpGet("RicercaNomeCategoria")]
        public async Task<ActionResult<IEnumerable<ServizioFornitoreDto>>> GetServiziByNomeCategoria(
            [FromQuery] string testoRicerca
        )
        {
            var testoRicercaParam = new SqlParameter(
                "@TestoRicerca",
                (object?)testoRicerca ?? DBNull.Value
            );

            var risultati = await _context.Database
                .SqlQueryRaw<ServizioFornitoreDto>(
                    "EXEC dbo.RicercaServiziByNomeCategoria @TestoRicerca",
                    testoRicercaParam
                )
                .ToListAsync();

            return Ok(risultati);
        }

         /**
         * Elimina l'associazione (Gestione) tra un fornitore e un servizio
         * Parametri:
         * - codiceFiscaleFornitore (char(16))
         * - codServizio (int)
         */
        [HttpDelete("Elimina")]
        public async Task<IActionResult> EliminaGestione(
            [FromQuery] string codiceFiscaleFornitore,
            [FromQuery] int codServizio
        )
        {
            if (string.IsNullOrWhiteSpace(codiceFiscaleFornitore))
                return BadRequest("codiceFiscaleFornitore è obbligatorio.");

            codiceFiscaleFornitore = codiceFiscaleFornitore.Trim();

            if (codiceFiscaleFornitore.Length != 16)
                return BadRequest("codiceFiscaleFornitore deve essere lungo 16 caratteri.");

            var pCF = new SqlParameter("@CodiceFiscaleFornitore", codiceFiscaleFornitore);
            var pCod = new SqlParameter("@CodServizio", codServizio);

            try
            {
                await _context.Database.ExecuteSqlRawAsync(
                    "EXEC dbo.DeleteGestione @CodiceFiscaleFornitore, @CodServizio",
                    pCF, pCod
                );

                return NoContent(); // 204
            }
            catch (SqlException ex) when (ex.Number == 50000) // RAISERROR senza numero specifico => 50000
            {
                // Messaggio dalla SP: 'Associazione non trovata.'
                return NotFound("Associazione non trovata.");
            }
        }

        /*
         * Questo metodo restituisce tutti i servizi di un fornitore tramite il suo codiceFiscale
         */

        [HttpGet("ServiziByFornitore/{codiceFiscale}")]
        public async Task<ActionResult<List<ServizioDto>>> GetServiziByFornitore(string codiceFiscale)
        {
            if (string.IsNullOrWhiteSpace(codiceFiscale))
                return BadRequest("Codice fiscale mancante.");

            codiceFiscale = codiceFiscale.Trim();

            if (codiceFiscale.Length != 16)
                return BadRequest("Codice fiscale non valido (deve essere 16 caratteri).");

            var pCF = new SqlParameter("@CodiceFiscale", codiceFiscale);

            var servizi = await _context.Database
                .SqlQueryRaw<ServizioDto>(
                    "EXEC dbo.GetServiziByFornitoreCodiceFiscale @CodiceFiscale",
                    pCF
                )
                .ToListAsync();

            if (servizi == null || servizi.Count == 0)
                return NotFound("Nessun servizio trovato per questo fornitore.");

            return Ok(servizi);
        }


    }
}
