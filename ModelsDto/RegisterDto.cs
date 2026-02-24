namespace WebApplicationSenioCare.ModelsDto

//Questo DTO rappresenta i dati del form di registrazione.
//È identico al modello Utente ma al posto di PasswordHash ha Password (quella che digita l'utente).
{
    public class RegisterDto
    {
        public string CodiceFiscale { get; set; } = null!;
        public string Nome { get; set; } = null!;
        public string Cognome { get; set; } = null!;
        public DateOnly DataNascita { get; set; }
        public string Genere { get; set; } = null!;
        public string Indirizzo { get; set; } = null!;
        public string CittaResidenza { get; set; } = null!;
        public string? Telefono { get; set; }
        public string Email { get; set; } = null!;
        public string Password { get; set; } = null!;  // password in chiaro, verrà hashata
    }
}
