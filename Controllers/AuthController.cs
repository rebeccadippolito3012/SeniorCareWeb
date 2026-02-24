using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebApplicationSenioCare.ModelsDto;
using WebApplicationSenioCare.Models;
using WebApplicationSenioCare.Services;

namespace WebApplicationSenioCare.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase  // ← ControllerBase, non Controller
{
    private readonly SeniorCareContext _context;
    private readonly JwtService _jwtService;

    public AuthController(SeniorCareContext context, JwtService jwtService)
    {
        _context = context;
        _jwtService = jwtService;
    }

    // -------------------------------------------------------
    // REGISTRAZIONE
    // POST /api/auth/register
    // -------------------------------------------------------
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        // Controlla se esiste già un utente con la stessa email o CF
        bool esisteGia = _context.Utentes
            .Any(u => u.Email == dto.Email || u.CodiceFiscale == dto.CodiceFiscale);

        if (esisteGia)
            return BadRequest(new { messaggio = "Email o Codice Fiscale già registrati" });

        // Crea il nuovo utente hashando la password
        var utente = new Utente
        {
            CodiceFiscale = dto.CodiceFiscale,
            Nome = dto.Nome,
            Cognome = dto.Cognome,
            DataNascita = dto.DataNascita,
            Genere = dto.Genere,
            Indirizzo = dto.Indirizzo,
            CittaResidenza = dto.CittaResidenza,
            Telefono = dto.Telefono,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password)
        };

        _context.Utentes.Add(utente);
        await _context.SaveChangesAsync();

        return Ok(new { messaggio = "Registrazione avvenuta con successo" });
    }

    // -------------------------------------------------------
    // REGISTRAZIONE FORNITORE
    // POST /api/auth/register-fornitore
    // -------------------------------------------------------
    [HttpPost("register-fornitore")]
    public async Task<IActionResult> RegisterFornitore([FromBody] RegisterFornitoreDto dto)
    {
        // Controlla se utente esiste già
        bool esisteGia = _context.Utentes
            .Any(u => u.Email == dto.Email || u.CodiceFiscale == dto.CodiceFiscale);

        if (esisteGia)
            return BadRequest(new { messaggio = "Email o Codice Fiscale già registrati" });

        // Controlla se la partita IVA è già registrata
        bool partitaIvaEsisteGia = _context.Fornitores
            .Any(f => f.PartitaIvaFornitore == dto.PartitaIvaFornitore);

        if (partitaIvaEsisteGia)
            return BadRequest(new { messaggio = "Partita IVA già registrata" });

        // Controlla se il servizio selezionato esiste nel database
        bool servizioEsiste = _context.Servizios
            .Any(s => s.CodServizio == dto.CodServizio);

        if (!servizioEsiste)
            return BadRequest(new { messaggio = "Servizio non trovato" });

        // Crea prima l'utente
        var utente = new Utente
        {
            CodiceFiscale = dto.CodiceFiscale,
            Nome = dto.Nome,
            Cognome = dto.Cognome,
            DataNascita = dto.DataNascita,
            Genere = dto.Genere,
            Indirizzo = dto.Indirizzo,
            CittaResidenza = dto.CittaResidenza,
            Telefono = dto.Telefono,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password)
        };

        _context.Utentes.Add(utente);

        // Poi crea il fornitore collegato all'utente tramite CodiceFiscale
        var fornitore = new Fornitore
        {
            PartitaIvaFornitore = dto.PartitaIvaFornitore,
            Abbonamento = dto.Abbonamento,
            CodiceFiscale = dto.CodiceFiscale,
            CodServizio = dto.CodServizio
        };

        _context.Fornitores.Add(fornitore);

        // Salva tutto insieme — se uno fallisce, fallisce tutto
        await _context.SaveChangesAsync();

        return Ok(new { messaggio = "Registrazione fornitore avvenuta con successo" });
    }

    // -------------------------------------------------------
    // LOGIN
    // POST /api/auth/login
    // -------------------------------------------------------
    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginDto dto)
    {
        // Cerca l'utente nel database per email
        var utente = _context.Utentes
            .FirstOrDefault(u => u.Email == dto.Email);

        // Se l'utente non esiste o la password è sbagliata → errore generico
        if (utente == null || !BCrypt.Net.BCrypt.Verify(dto.Password, utente.PasswordHash))
            return Unauthorized(new { messaggio = "Credenziali non valide" });

        // Credenziali corrette → genera il token JWT
        var token = _jwtService.GeneraToken(utente);

        // Ritorna il token come JSON → sarà il client a salvarlo e inviarlo nelle richieste successive
        return Ok(new { token });
    }

    // -------------------------------------------------------
    // LOGOUT
    // POST /api/auth/logout
    // -------------------------------------------------------
    [HttpPost("logout")]
    [Authorize]
    public IActionResult Logout()
    {
        // Nelle API il logout lato server non ha senso perché i JWT sono stateless
        // È il client (Swagger, app mobile, frontend) che deve semplicemente
        // smettere di inviare il token nelle richieste successive
        return Ok(new { messaggio = "Logout effettuato. Elimina il token dal client." });
    }
}