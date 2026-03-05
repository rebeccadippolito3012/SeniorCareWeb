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
         * Si inserisce il codice della prenotazione di cui si vuole modificare lo stato e il nuovo stato da settare (0, 1, 2)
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


        //[HttpPut("AggiornaStatoPrenotazione")]
        //[Authorize]
        //public async Task<ActionResult> AggiornaStatoPrenotazione(int codPrenotazione, EnumStatoPrenotazione nuovoStato)
        //{
        //    // CF preso dal token
        //    var codiceFiscaleFornitore = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        //    if (codiceFiscaleFornitore == null)
        //        return Unauthorized("Claim utente non trovato nel token.");

        //    // recupera la prenotazione
        //    var prenotazione = await _context.Prenotaziones
        //        .FirstOrDefaultAsync(p => p.CodPrenotazione == codPrenotazione
        //                               && p.CodiceFiscaleFornitore == codiceFiscaleFornitore);

        //    if (prenotazione == null)
        //        return NotFound("Prenotazione non trovata o non appartiene a questo fornitore.");

        //    // SE accettazione con controproposta
        //    if (prenotazione.Stato == EnumStatoPrenotazione.InAttesa
        //        && nuovoStato == EnumStatoPrenotazione.Accettata
        //        && prenotazione.ControProposta != null)
        //    {
        //        prenotazione.DataErogazione = prenotazione.ControProposta.Value;
        //    }

        //    // aggiorna lo stato
        //    prenotazione.Stato = nuovoStato;

        //    await _context.SaveChangesAsync();

        //    return Ok("Stato prenotazione aggiornato.");
        //}

        /*
         * Metodo che restituisce le prenotazioni (vista fornitore) ordinate per data erogazione
         * Il fornitore con questo metodo vedrà le prenotazioni ordinate per data con il nome servizio e i dati principali del cliente che ha effettuato la prenotazione
         */
        [HttpGet("OrdinaPrenotazioniByDataFornitore")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<PrenotazioniOrdinateDto>>> OrdinaPrenotazioniByData([FromQuery] string ordine = "ASC")
        {
            var pOrdine = new SqlParameter("@ordine", ordine);

            var result = await _context.Database
                .SqlQueryRaw<PrenotazioniOrdinateDto>(
                    "EXEC dbo.OrdinaPrenotazioniByDataFornitore @ordine",
                    pOrdine
                )
                .ToListAsync();

            return Ok(result);
        }


        /***********************    QUI INIZIANO I METODI PER LA PRENOTAZIONE PER L'UTENTE   **********************/

        /**
         * Metodo che permette all'utente di creare una nuova prenotazione
         */
        [HttpPost("CreaPrenotazione")]
        [Authorize]
        public async Task<ActionResult> CreaPrenotazione([FromBody] CreaPrenotazioneDto dto)
        {
            // codice fiscale utente preso dal token
            var codiceFiscale = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (codiceFiscale == null)
                return Unauthorized("Claim utente non trovato nel token.");

            var pData = new SqlParameter("@dataErogazione", dto.DataErogazione);
            var pIndirizzo = new SqlParameter("@indirizzoErogazione", dto.IndirizzoErogazione);
            var pEmailFamiliare = new SqlParameter("@emailFamiliare", dto.EmailFamiliare);
            var pServizio = new SqlParameter("@codServizio", dto.CodServizio);
            var pCf = new SqlParameter("@codiceFiscale", codiceFiscale);
            var pCfFornitore = new SqlParameter("@codiceFiscaleFornitore", dto.CodiceFiscaleFornitore);

            await _context.Database.ExecuteSqlRawAsync(
                "EXEC dbo.CreaPrenotazione @dataErogazione, @indirizzoErogazione, @emailFamiliare, @codServizio, @codiceFiscale, @codiceFiscaleFornitore",
                pData, pIndirizzo, pEmailFamiliare, pServizio, pCf, pCfFornitore
            );

            return Ok("Prenotazione creata con successo.");
        }

        /*
         * Questo metodo restituisce le prenotazioni effettuate dall'utente
         * Serve all'utente per visualizzare tutte le sue prenotazioni
         * Il metodo restituisce i dati delle prenotazioni, i dati del servizio, i dati del fornitore del servizio
         */
        [HttpGet("GetPrenotazioniEffettuateUtente")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<PrenotazioniUtenteDto>>> GetPrenotazioniUtente([FromQuery] string? nomeServizio = null)
        {
            // CF preso dal token
            var codiceFiscaleUtente = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (codiceFiscaleUtente == null)
                return Unauthorized("Claim utente non trovato nel token.");

            var pCf = new SqlParameter("@CodiceFiscaleUtente", codiceFiscaleUtente);

            var pNomeServizio = new SqlParameter("@NomeServizio",
                string.IsNullOrWhiteSpace(nomeServizio) ? (object)DBNull.Value : nomeServizio);

            var result = await _context.Database
                .SqlQueryRaw<PrenotazioniUtenteDto>(
                    "EXEC dbo.GetPrenotazioniUtenteByNome @CodiceFiscaleUtente, @NomeServizio",
                    pCf, pNomeServizio
                )
                .ToListAsync();

            return Ok(result);
        }

        /*
         * Metodo che restituisce le prenotazioni effettuate da un utente ordinate (Asc o desc) (view utente)
         */
        [HttpGet("OrdinaPrenotazioniUtente")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<PrenotazioniUtenteDto>>> OrdinaPrenotazioniUtente([FromQuery] string? ordine = "ASC")
        {
            // CF preso dal token
            var codiceFiscaleUtente = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (codiceFiscaleUtente == null)
                return Unauthorized("Claim utente non trovato nel token.");

            var pCf = new SqlParameter("@CodiceFiscaleUtente", codiceFiscaleUtente);

            var pOrdine = new SqlParameter("@Ordine",
                string.IsNullOrWhiteSpace(ordine) ? "ASC" : ordine);

            var result = await _context.Database
                .SqlQueryRaw<PrenotazioniUtenteDto>(
                    "EXEC dbo.OrdinaPrenotazioniUtenteByData @CodiceFiscaleUtente, @Ordine",
                    pCf, pOrdine
                )
                .ToListAsync();

            return Ok(result);
        }




    }
}