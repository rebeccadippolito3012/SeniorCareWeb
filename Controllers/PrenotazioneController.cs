using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Security.Claims;
using System.Threading.Tasks;
using WebApplicationSenioCare.Models;
using WebApplicationSenioCare.ModelsDto;

namespace WebApplicationSenioCare.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PrenotazioneController : ControllerBase
    {
        private readonly SeniorCareContext _context;

        public PrenotazioneController(SeniorCareContext context)
        {
            _context = context;
        }

        /**
         * Questo metodo restituisce le prenotazioni di un singolo fornitore
         * Le prenotazioni si possono filtrare secondo i parametri opzionali - nome servizio o stato
         */
        [HttpGet("GetPrenotazioniRicevute")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<PrenotazioneFornitoreDto>>> GetPrenotazioniRicevute([FromQuery] string? nomeServizio = null, [FromQuery] byte? statoPrenotazione = null)
        {
            // CF preso dal token
            var codiceFiscaleFornitore = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            //var codiceFiscaleFornitore = "BNCLCU85M01H501Z";  prova hard coded

            if (codiceFiscaleFornitore == null)
                return Unauthorized("Claim utente non trovato nel token.");

            // Parametri SQL (DBNull per i filtri opzionali)
            var pCf = new SqlParameter("@CodiceFiscaleFornitore", codiceFiscaleFornitore);

            var pNome = new SqlParameter("@NomeServizio",
                string.IsNullOrWhiteSpace(nomeServizio) ? (object)DBNull.Value : nomeServizio);

            var pStato = new SqlParameter("@StatoPrenotazione",
                statoPrenotazione.HasValue ? statoPrenotazione.Value : (object)DBNull.Value);

            var result = await _context.Database
                .SqlQueryRaw<PrenotazioneFornitoreDto>(
                    "EXEC dbo.sp_PrenotazioniFornitore @CodiceFiscaleFornitore, @NomeServizio, @StatoPrenotazione",
                    pCf, pNome, pStato
                )
                .ToListAsync();

            return Ok(result);
        }


        /*
         * Questo metodo aggiorna lo stato della prenotazione.
         * Si inserisce il codice della prenotazione di cui si vuole modificare lo stato e il nuovo stato da settare
         */
        [HttpPut("AggiornaStatoPrenotazione")]
        [Authorize]
        public async Task<ActionResult> AggiornaStatoPrenotazione(int codPrenotazione, EnumStatoPrenotazione nuovoStato)
        {
            // CF preso dal token
            var codiceFiscaleFornitore = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (codiceFiscaleFornitore == null)
                return Unauthorized("Claim utente non trovato nel token.");

            // recupera la prenotazione
            var prenotazione = await _context.Prenotaziones
                .FirstOrDefaultAsync(p => p.CodPrenotazione == codPrenotazione
                                       && p.CodiceFiscaleFornitore == codiceFiscaleFornitore);

            if (prenotazione == null)
                return NotFound("Prenotazione non trovata o non appartiene a questo fornitore.");

            // aggiorna lo stato
            prenotazione.Stato = nuovoStato;

            await _context.SaveChangesAsync();

            return Ok("Stato prenotazione aggiornato.");
        }



    }
}