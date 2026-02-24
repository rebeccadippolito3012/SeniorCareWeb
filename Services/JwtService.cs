using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using WebApplicationSenioCare.Models;

namespace WebApplicationSenioCare.Services
//Il JwtService è una classe di servizio il cui unico compito è generare un token JWT partendo dai dati dell'utente.
//Teniamo questa logica separata dal controller per mantenere il codice pulito.
{
    public class JwtService
    {
        // IConfiguration ci permette di leggere i valori da appsettings.json
        private readonly IConfiguration _config;

        public JwtService(IConfiguration config)
        {
            _config = config;
        }

        public string GeneraToken(Utente utente)
        {
            // I "claims" sono le informazioni che vogliamo salvare dentro il token
            // Sono come un pacchetto di dati che identifica l'utente
            var claims = new[]
            {
            new Claim(ClaimTypes.NameIdentifier, utente.CodiceFiscale), // identificatore univoco
            new Claim(ClaimTypes.Email, utente.Email),
            new Claim(ClaimTypes.GivenName, utente.Nome),
            new Claim(ClaimTypes.Surname, utente.Cognome),
        };

            // Creiamo la chiave di firma partendo dalla stringa in appsettings.json
            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));

            // Definiamo l'algoritmo di firma (HmacSha256 è lo standard)
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            // Calcoliamo la data di scadenza del token
            var expire = DateTime.UtcNow.AddMinutes(
                double.Parse(_config["Jwt:ExpireMinutes"]!));

            // Assembliamo il token con tutte le informazioni
            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: expire,
                signingCredentials: creds
            );

            // Convertiamo il token in una stringa (quella che inizia con "eyJ...")
            return new JwtSecurityTokenHandler().WriteToken(token);
        }

    }
}
