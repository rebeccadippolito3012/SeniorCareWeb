using Microsoft.AspNetCore.Authorization;
// Importa le classi base per creare controller e gestire richieste HTTP
using Microsoft.AspNetCore.Mvc;
using WebApplicationSenioCare.ModelsDto;
using WebApplicationSenioCare.Models;
using WebApplicationSenioCare.Services;

namespace WebApplicationSenioCare.Controllers;


// Indica che questa classe è un controller API
// ASP.NET Core gestisce automaticamente validazioni e binding dei dati
[ApiController]

// Imposta la route base del controller
// Tutte le rotte qui dentro inizieranno con /api/auth
[Route("api/auth")]

// Definisce il controller AuthController
// Eredita da ControllerBase perché è un'API e non deve restituire viste HTML
public class AuthController : ControllerBase  // ← ControllerBase, non Controller
{
    private readonly SeniorCareContext _context;  // Campo privato che contiene il DbContext serve per accedere al DB
    private readonly JwtService _jwtService;  // Campo privato che contiene il servizio per generare token JWT


    // Costruttore del controller
    // Riceve dal sistema di dependency injection il DbContext e il JwtService
    public AuthController(SeniorCareContext context, JwtService jwtService)
    {
        _context = context;  // Salva il DbContext nel campo privato
        _jwtService = jwtService;
    }

    // -------------------------------------------------------
    // REGISTRAZIONE
    // POST /api/auth/register
    // -------------------------------------------------------
    [HttpPost("register")]  // Questo metodo risponde a una richiesta POST su /api/auth/register

    // Metodo per registrare un nuovo utente
    // Riceve i dati dal body della richiesta e li salva in dto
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
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password) // Non salva la password in chiaro
            // La trasforma in un hash sicuro usando BCrypt
        };
        // Aggiunge il nuovo utente al DbContext
        // Per ora è solo in memoria, non ancora nel database
        _context.Utentes.Add(utente);

        // Salva davvero il nuovo utente nel database in modo asincrono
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
            CodiceFiscale = dto.CodiceFiscale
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