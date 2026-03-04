using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using WebApplicationSenioCare.Models;
using WebApplicationSenioCare.ModelsDto;
using System.Security.Claims;

namespace WebApplicationSenioCare.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UtenteController : ControllerBase
    {
        private readonly SeniorCareContext _context;

        public UtenteController(SeniorCareContext context)
        {
            _context = context;
        }

    
        /*
         * Questo metodo recupera il codiceFiscale (userID) dal JWT dell'utente loggato
         * Grazie a userId effettua la query richiamando la stored procedure e lo passa come parametro. Permettendo di visualizzare solo i dati dell'utente loggato
         */
        [HttpGet("GetUser")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<UtenteDto>>> GetUser()
        {
            // Recuper userId (codiceFiscale) dal jwt dell'utente loggato
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (userId == null)
                return Unauthorized("Claim utente non trovato nel token.");

            var userIdparam = new SqlParameter("@CodiceFiscale", userId);
            var user = await _context.Database
                .SqlQueryRaw<UtenteDto>("EXEC GetUtente @CodiceFiscale", userIdparam)
                .ToListAsync();
            return user;
        }

        /*
         * Questo metodo permette di modificare i campi di un utente/fornitore
         * In particolare Indirizzo, cittaResidenza o telefono.
         */
        [HttpPut("UpdateProfilo")]
        [Authorize]
        public async Task<ActionResult> UpdateProfilo([FromBody] UpdateProfiloUtenteDto dto)
        {
            //recupero idUtente del jwt dell'utente loggato
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (userId == null)
                return Unauthorized("Claim utente non trovato nel token.");

            var codiceFiscaleParam = new SqlParameter("@CodiceFiscale", userId);
            var indirizzoParam = new SqlParameter("@Indirizzo", (object?)dto.Indirizzo ?? DBNull.Value);
            var cittaParam = new SqlParameter("@CittaResidenza", (object?)dto.CittaResidenza ?? DBNull.Value);
            var telefonoParam = new SqlParameter("@Telefono", (object?)dto.Telefono ?? DBNull.Value);

            await _context.Database.ExecuteSqlRawAsync(
                "EXEC UpdateProfiloUtente @CodiceFiscale, @Indirizzo, @CittaResidenza, @Telefono",
                codiceFiscaleParam, indirizzoParam, cittaParam, telefonoParam
            );

            return Ok("Profilo aggiornato con successo.");
        }




    }

}   
