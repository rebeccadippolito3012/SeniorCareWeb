using Microsoft.AspNetCore.Authentication.JwtBearer;
// Importa le classi necessarie per usare l'autenticazione JWT in ASP.NET Core

using Microsoft.EntityFrameworkCore;
// Importa Entity Framework Core, necessario per lavorare con il database

using Microsoft.IdentityModel.Tokens;
// Importa le classi per validare e gestire la sicurezza dei token

using Microsoft.OpenApi.Models;
// Importa le classi usate da Swagger per documentare le API

using System.Text;
// Serve per usare Encoding.UTF8 e convertire la chiave JWT in byte

using WebApplicationSenioCare.Models;
// Importa i modelli dell'applicazione, come il DbContext

using WebApplicationSenioCare.Services;
// Importa i servizi personalizzati, come JwtService

namespace WebApplicationSenioCare
// Definisce il namespace principale del progetto
{
    public class Program
    // Classe principale dell'applicazione
    {
        public static void Main(string[] args)
        // Metodo principale da cui parte l'app
        {
            var builder = WebApplication.CreateBuilder(args);
            // Crea il builder dell'applicazione, usato per configurare servizi e pipeline

            // Controllers
            builder.Services.AddControllers();
            // Registra il supporto ai controller API

            builder.Services.AddEndpointsApiExplorer();
            // Permette a Swagger di esplorare automaticamente gli endpoint disponibili

            // -----------------------------------------------
            // CORS — permette al frontend React (localhost:5173)
            // di fare chiamate al backend .NET (localhost:7259)
            // Senza questo il browser blocca tutte le richieste!
            // -----------------------------------------------
            builder.Services.AddCors(options =>
            // Aggiunge il servizio CORS alla dependency injection
            {
                options.AddPolicy("FrontendPolicy", policy =>
                // Definisce una policy CORS chiamata "FrontendPolicy"
                {
                    policy
                        // Indirizzo del frontend React — Vite usa la porta 5173
                        .WithOrigins("http://localhost:5173")
                        // Permette richieste solo da questo indirizzo

                        // Permette tutti i metodi HTTP (GET, POST, PUT, DELETE ecc.)
                        .AllowAnyMethod()
                        // Consente qualsiasi metodo HTTP

                        // Permette tutti gli header (Content-Type, Authorization ecc.)
                        .AllowAnyHeader()
                        // Consente qualsiasi header nella richiesta

                        // Permette l'invio di cookie e credenziali
                        // Necessario perché usiamo credentials: "include" nel fetch
                        .AllowCredentials();
                    // Permette l'invio di credenziali tra frontend e backend
                });
            });

            // -----------------------------------------------
            // Swagger con supporto JWT
            // -----------------------------------------------
            builder.Services.AddSwaggerGen(options =>
            // Aggiunge Swagger per documentare e testare le API
            {
                options.SwaggerDoc("v1", new OpenApiInfo { Title = "SenioCare API", Version = "v1" });
                // Crea un documento Swagger chiamato v1 con titolo e versione

                options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
                // Definisce uno schema di sicurezza chiamato "Bearer"
                {
                    Name = "Authorization",
                    // Nome dell'header che conterrà il token

                    Type = SecuritySchemeType.Http,
                    // Indica che la sicurezza usa un meccanismo HTTP

                    Scheme = "Bearer",
                    // Specifica che il tipo di autenticazione è Bearer

                    BearerFormat = "JWT",
                    // Specifica che il formato del token è JWT

                    In = ParameterLocation.Header,
                    // Dice che il token verrà inviato nell'header HTTP

                    Description = "Inserisci il token così: Bearer {token}"
                    // Descrizione visualizzata in Swagger
                });

                options.AddSecurityRequirement(new OpenApiSecurityRequirement
                // Indica a Swagger che per alcune chiamate serve usare lo schema Bearer
                {
                    {
                        new OpenApiSecurityScheme
                        // Crea un riferimento allo schema di sicurezza definito sopra
                        {
                            Reference = new OpenApiReference
                            {
                                Type = ReferenceType.SecurityScheme,
                                // Tipo del riferimento: schema di sicurezza

                                Id = "Bearer"
                                // Nome dello schema da richiamare
                            }
                        },
                        Array.Empty<string>()
                        // Non sono richiesti scope particolari
                    }
                });
            });

            // -----------------------------------------------
            // Database
            // -----------------------------------------------
            builder.Services.AddDbContext<SeniorCareContext>(options =>
            // Registra il DbContext per poter usare il database nell'app
                options.UseSqlServer(
                    builder.Configuration.GetConnectionString("DefaultConnection")));
            // Configura Entity Framework per usare SQL Server
            // La stringa di connessione viene letta da appsettings.json

            // -----------------------------------------------
            // JWT Service (la classe che crea i token)
            // -----------------------------------------------
            builder.Services.AddScoped<JwtService>();
            // Registra JwtService come servizio scoped
            // Verrà creato una volta per ogni richiesta HTTP

            // -----------------------------------------------
            // Autenticazione JWT
            // -----------------------------------------------
            builder.Services.AddAuthentication(options =>
            // Aggiunge il servizio di autenticazione
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                // Imposta JWT Bearer come schema predefinito per autenticare l'utente

                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
                // Imposta JWT Bearer come schema usato quando serve richiedere autenticazione
            })
            .AddJwtBearer(options =>
            // Configura l'autenticazione usando token JWT
            {
                options.TokenValidationParameters = new TokenValidationParameters
                // Definisce le regole per validare i token ricevuti
                {
                    ValidateIssuer = true,
                    // Controlla che il token sia stato emesso dal server corretto

                    ValidateAudience = true,
                    // Controlla che il token sia destinato al destinatario corretto

                    ValidateLifetime = true,
                    // Controlla che il token non sia scaduto

                    ValidateIssuerSigningKey = true,
                    // Controlla che la firma del token sia valida

                    ValidIssuer = builder.Configuration["Jwt:Issuer"],
                    // Legge da configurazione il valore corretto dell'issuer

                    ValidAudience = builder.Configuration["Jwt:Audience"],
                    // Legge da configurazione il valore corretto dell'audience

                    IssuerSigningKey = new SymmetricSecurityKey(
                        Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
                    // Crea la chiave segreta usata per verificare la firma del token
                };
            });

            builder.Services.AddAuthorization();
            // Aggiunge il servizio di autorizzazione
            // Serve per controllare chi può accedere alle rotte protette

            // -----------------------------------------------
            var app = builder.Build();
            // Costruisce l'applicazione vera e propria
            // -----------------------------------------------

            if (app.Environment.IsDevelopment())
            // Controlla se l'app è in ambiente di sviluppo
            {
                app.UseSwagger();
                // Abilita Swagger JSON

                app.UseSwaggerUI();
                // Abilita l'interfaccia grafica di Swagger nel browser
            }

            app.UseHttpsRedirection();
            // Reindirizza automaticamente le richieste HTTP verso HTTPS

            // IMPORTANTE: UseCors deve stare PRIMA di UseAuthentication
            // e PRIMA di MapControllers — altrimenti non funziona!
            app.UseCors("FrontendPolicy");
            // Applica la policy CORS chiamata "FrontendPolicy"

            // IMPORTANTE: Authentication deve stare PRIMA di Authorization
            app.UseAuthentication();
            // Legge il token inviato dal client e prova ad autenticare l'utente

            app.UseAuthorization();
            // Controlla se l'utente autenticato ha il permesso di accedere alle rotte

            app.MapControllers();
            app.Run();
            // Collega i controller alle rotte HTTP dell'applicazione


            // Avvia l'applicazione
        }
    }
}
// Program.cs è il file principale dell'applicazione ASP.NET Core.
//
// Qui vengono configurati:
//
// - i controller (API)
// - il CORS (connessione con il frontend)
// - Swagger (test delle API)
// - il database con Entity Framework
// - il servizio JWT per creare i token
// - autenticazione e autorizzazione
//
// Infine l'app viene costruita e avviata.
//
// In sintesi:
// è il punto centrale dove si configura tutto il backend.