using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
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

        /*
         * GET: api/Servizio/Ricerca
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
                    "EXEC dbo.GetServiziByCategoriaCittaTariffa @Categoria, @Citta, @TariffaMax",
                    categoriaParam,
                    cittaParam,
                    tariffaParam
                )
                .ToListAsync();

            return Ok(risultati);
        }


        [HttpGet("ServiziOrdinati")]
        public async Task<ActionResult<IEnumerable<ServizioFornitoreDto>>> GetServiziOrdinati(
            [FromQuery] string ordinaPer = "tariffa",
            [FromQuery] string direzione = "ASC"
        )
        {
            ordinaPer = ordinaPer.Trim().ToLower();
            direzione = direzione.Trim().ToUpper();

            if (ordinaPer != "tariffa" &&
                ordinaPer != "categoria" &&
                ordinaPer != "durata")
            {
                return BadRequest("ordinaPer deve essere: tariffa | categoria | durata");
            }

            if (direzione != "ASC" && direzione != "DESC")
            {
                return BadRequest("direzione deve essere: ASC | DESC");
            }

            var ordinaPerParam = new SqlParameter("@OrdinaPer", ordinaPer);
            var direzioneParam = new SqlParameter("@Direzione", direzione);

            var risultati = await _context.Database
                .SqlQueryRaw<ServizioFornitoreDto>(
                    "EXEC dbo.GetServiziOrderByTariffaCategoriaDurata @OrdinaPer, @Direzione",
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
                    "EXEC dbo.GetServiziByNomeCategoria @TestoRicerca",
                    testoRicercaParam
                )
                .ToListAsync();

            return Ok(risultati);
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


    }
}