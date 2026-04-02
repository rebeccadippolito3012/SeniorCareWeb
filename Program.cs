using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;
using WebApplicationSenioCare.Models;
using WebApplicationSenioCare.Services;

namespace WebApplicationSenioCare
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Controllers
            builder.Services.AddControllers();
            builder.Services.AddEndpointsApiExplorer();

            // -----------------------------------------------
            // CORS — permette al frontend React (localhost:5173)
            // di fare chiamate al backend .NET (localhost:7259)
            // Senza questo il browser blocca tutte le richieste!
            // -----------------------------------------------
            builder.Services.AddCors(options =>
            {
                options.AddPolicy("FrontendPolicy", policy =>
                {
                    policy
                        // Indirizzo del frontend React — Vite usa la porta 5173
                        .WithOrigins("http://localhost:5173")
                        // Permette tutti i metodi HTTP (GET, POST, PUT, DELETE ecc.)
                        .AllowAnyMethod()
                        // Permette tutti gli header (Content-Type, Authorization ecc.)
                        .AllowAnyHeader()
                        // Permette l'invio di cookie e credenziali
                        // Necessario perché usiamo credentials: "include" nel fetch
                        .AllowCredentials();
                });
            });

            // -----------------------------------------------
            // Swagger con supporto JWT
            // -----------------------------------------------
            builder.Services.AddSwaggerGen(options =>
            {
                options.SwaggerDoc("v1", new OpenApiInfo { Title = "SenioCare API", Version = "v1" });

                options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
                {
                    Name = "Authorization",
                    Type = SecuritySchemeType.Http,
                    Scheme = "Bearer",
                    BearerFormat = "JWT",
                    In = ParameterLocation.Header,
                    Description = "Inserisci il token così: Bearer {token}"
                });

                options.AddSecurityRequirement(new OpenApiSecurityRequirement
                {
                    {
                        new OpenApiSecurityScheme
                        {
                            Reference = new OpenApiReference
                            {
                                Type = ReferenceType.SecurityScheme,
                                Id = "Bearer"
                            }
                        },
                        Array.Empty<string>()
                    }
                });
            });

            // -----------------------------------------------
            // Database
            // -----------------------------------------------
            builder.Services.AddDbContext<SeniorCareContext>(options =>
                options.UseSqlServer(
                    builder.Configuration.GetConnectionString("DefaultConnection")));

            // -----------------------------------------------
            // JWT Service (la classe che crea i token)
            // -----------------------------------------------
            builder.Services.AddScoped<JwtService>();

            // -----------------------------------------------
            // Autenticazione JWT
            // -----------------------------------------------
            builder.Services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = builder.Configuration["Jwt:Issuer"],
                    ValidAudience = builder.Configuration["Jwt:Audience"],
                    IssuerSigningKey = new SymmetricSecurityKey(
                        Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
                };
            });

            builder.Services.AddAuthorization();

            // -----------------------------------------------
            var app = builder.Build();
            // -----------------------------------------------

            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            app.UseHttpsRedirection();

            // IMPORTANTE: UseCors deve stare PRIMA di UseAuthentication
            // e PRIMA di MapControllers — altrimenti non funziona!
            app.UseCors("FrontendPolicy");

            // IMPORTANTE: Authentication deve stare PRIMA di Authorization
            app.UseAuthentication();
            app.UseAuthorization();

            app.MapControllers();
            app.Run();
        }
    }
}