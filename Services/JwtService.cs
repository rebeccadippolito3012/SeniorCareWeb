using System.IdentityModel.Tokens.Jwt;
// Importa le classi necessarie per creare e gestire token JWT

using System.Security.Claims;
// Importa le classi per lavorare con i "claims", cioè informazioni sull'utente dentro il token

using System.Text;
// Serve per usare Encoding.UTF8, necessario a convertire la chiave segreta in byte


using Microsoft.IdentityModel.Tokens;
// Contiene le classi per la sicurezza dei token, come chiavi e credenziali di firma


using WebApplicationSenioCare.Models;
// Importa il namespace dove si trova il modello Utente



namespace WebApplicationSenioCare.Services
//Il JwtService è una classe di servizio il cui unico compito è generare un token JWT partendo dai dati dell'utente.
//Teniamo questa logica separata dal controller per mantenere il codice pulito.
{
    // Definisce la classe JwtService, che ha il compito di generare token JWT
    public class JwtService
    {
        // IConfiguration ci permette di leggere i valori da appsettings.json
        private readonly IConfiguration _config;  // Campo privato e readonly che contiene la configurazione dell'app

        // Costruttore della classe: viene eseguito quando viene creato un oggetto JwtService
        public JwtService(IConfiguration config)
        {
            _config = config; // Salva la configurazione ricevuta nel campo privato _config

        }
        // Metodo pubblico che riceve un oggetto Utente e restituisce una stringa
        // La stringa restituita sarà il token JWT generato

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
                // Specifica chi ha emesso il token, letto da appsettings.json

                audience: _config["Jwt:Audience"], // Specifica chi ha emesso il token, letto da appsettings.json
                claims: claims,// Inserisce nel token i claims definiti prima

                expires: expire, // Inserisce la data di scadenza del token


                signingCredentials: creds// Inserisce le credenziali di firma per firmare il token

            );
            // Converte l'oggetto JwtSecurityToken in una stringa JWT
            // Questa è la stringa finale che poi verrà inviata al client
            // Convertiamo il token in una stringa (quella che inizia con "eyJ...")
            return new JwtSecurityTokenHandler().WriteToken(token);
        }

    }
}
// Questo servizio prende un oggetto Utente e costruisce un token JWT
// contenente alcune informazioni dell’utente:
//
// - codice fiscale
// - email
// - nome
// - cognome
//
// Poi il token viene:
//
// - firmato con una chiave segreta
// - reso valido per un certo tempo
// - restituito come stringa
//
// Quella stringa poi viene usata dal client, per esempio:
//
// - in una richiesta HTTP
// - dentro l’header Authorization
// - con formato: Bearer <token>
//
// Così il server può riconoscere l’utente
// senza chiedere il login a ogni richiesta.
