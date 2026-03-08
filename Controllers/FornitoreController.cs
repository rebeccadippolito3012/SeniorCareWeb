using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using WebApplicationSenioCare.Models;
using WebApplicationSenioCare.ModelsDto;

namespace WebApplicationSenioCare.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FornitoreController : ControllerBase
    {
        private readonly SeniorCareContext _context;

        public FornitoreController(SeniorCareContext context)
        {
            _context = context;
        }

        /**
         * Verifica se un utente (codice fiscale) è anche un fornitore.
         * Ritorna true/false.
         */
        [HttpGet("IsUtenteFornitore/")]
        public async Task<ActionResult<bool>> IsUtenteFornitore()
        {
            // Recuper userId (codiceFiscale) dal jwt dell'utente loggato
            var codiceFiscale = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrWhiteSpace(codiceFiscale))
                return BadRequest("Codice fiscale mancante.");

            codiceFiscale = codiceFiscale.Trim();

            if (codiceFiscale.Length != 16)
                return BadRequest("Codice fiscale non valido (deve essere 16 caratteri).");

            var pCF = new SqlParameter("@CodiceFiscale", codiceFiscale);

            var res = await _context.Database
                .SqlQueryRaw<IsFornitoreDto>(
                    "EXEC dbo.IsUtenteFornitore @CodiceFiscale",
                    pCF
                )
                .ToListAsync();

            // La SP ritorna sempre 1 riga con IsFornitore (BIT)
            return Ok(res.FirstOrDefault()?.IsFornitore ?? false);
        }

        /**
         * Ritorna tutti i dati del fornitore (con anagrafica utente) dato un codice fiscale
         */
        [HttpGet("DettaglioFornitore/")]
        public async Task<ActionResult<FornitoreDto>> GetFornitoreDettaglio()
        {
            // Recuper userId (codiceFiscale) dal jwt dell'utente loggato
            var codiceFiscale = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrWhiteSpace(codiceFiscale))
                return BadRequest("Codice fiscale mancante.");

            codiceFiscale = codiceFiscale.Trim();

            if (codiceFiscale.Length != 16)
                return BadRequest("Codice fiscale non valido (deve essere 16 caratteri).");

            var pCF = new SqlParameter("@CodiceFiscale", codiceFiscale);

            var risultato = await _context.Database
                .SqlQueryRaw<FornitoreDto>(
                    "EXEC dbo.GetFornitoreDettaglioByCodiceFiscale @CodiceFiscale",
                    pCF
                )
                .ToListAsync();

            var fornitore = risultato.FirstOrDefault();

            if (fornitore == null)
                return NotFound("Fornitore non trovato.");

            return Ok(fornitore);
        }

        /**
         * Ricerca fornitori per città, genere, nome, cognome (tutti opzionali).
         * Esempio:
         * GET api/Fornitore/Cerca?citta=Milano&nome=Mar
         */
        [HttpGet("CercaFornitore")]
        public async Task<ActionResult<List<FornitoreDto>>> CercaFornitori(
            [FromQuery] string? citta,
            [FromQuery] string? genere,
            [FromQuery] string? nome,
            [FromQuery] string? cognome)
        {
            // Normalizzo: stringhe vuote -> null (così la SP le ignora)
            citta = string.IsNullOrWhiteSpace(citta) ? null : citta.Trim();
            genere = string.IsNullOrWhiteSpace(genere) ? null : genere.Trim();
            nome = string.IsNullOrWhiteSpace(nome) ? null : nome.Trim();
            cognome = string.IsNullOrWhiteSpace(cognome) ? null : cognome.Trim();

            var pCitta = new SqlParameter("@Citta", (object?)citta ?? DBNull.Value);
            var pGenere = new SqlParameter("@Genere", (object?)genere ?? DBNull.Value);
            var pNome = new SqlParameter("@Nome", (object?)nome ?? DBNull.Value);
            var pCognome = new SqlParameter("@Cognome", (object?)cognome ?? DBNull.Value);

            var risultati = await _context.Database
                .SqlQueryRaw<FornitoreDto>(
                    "EXEC dbo.CercaFornitori @Citta, @Genere, @Nome, @Cognome",
                    pCitta, pGenere, pNome, pCognome
                )
                .ToListAsync();

            return Ok(risultati);
        }

        /**
         * Ritorna tutti i fornitori presenti nel sistema
         * Da utilizzare quando vuoi caricare agli utenti tutti i fornitori del sistema
         * GET: api/Fornitore/Tutti
         */
        [HttpGet("AllFornitori")]
        public async Task<ActionResult<List<FornitoreDto>>> GetTuttiFornitori()
        {
            var risultati = await _context.Database
                .SqlQueryRaw<FornitoreDto>(
                    "EXEC dbo.GetAllFornitori"
                )
                .ToListAsync();

            if (risultati == null || risultati.Count == 0)
                return NotFound("Nessun fornitore presente nel sistema.");

            return Ok(risultati);
        }

        /**
         * Ordinamento fornitori per Nome, Cognome o DataNascita
         * GET: api/Fornitore/Ordinati?ordinaPer=Nome&direzione=DESC
         */
        [HttpGet("Ordinati")]
        public async Task<ActionResult<List<FornitoreDto>>> GetFornitoriOrdinati(
            [FromQuery] string? ordinaPer,
            [FromQuery] string? direzione)
        {
            ordinaPer = string.IsNullOrWhiteSpace(ordinaPer) ? "Cognome" : ordinaPer.Trim();
            direzione = string.IsNullOrWhiteSpace(direzione) ? "ASC" : direzione.Trim().ToUpper();

            var pOrdinaPer = new SqlParameter("@OrdinaPer", ordinaPer);
            var pDirezione = new SqlParameter("@Direzione", direzione);

            var risultati = await _context.Database
                .SqlQueryRaw<FornitoreDto>(
                    "EXEC dbo.GetFornitoriOrdinati @OrdinaPer, @Direzione",
                    pOrdinaPer, pDirezione
                )
                .ToListAsync();

            return Ok(risultati);
        }



    }
}