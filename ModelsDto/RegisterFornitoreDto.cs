namespace WebApplicationSenioCare.ModelsDto
//Questo DTO rappresenta i dati del form di registrazione del fornitore.
//È identico al modello Utente/Fornitore ma al posto di PasswordHash ha Password (quella che digita l'utente).
{
    public class RegisterFornitoreDto
    {
        // Dati utente (stessi della registrazione normale)
        public string CodiceFiscale { get; set; } = null!;
        public string Nome { get; set; } = null!;
        public string Cognome { get; set; } = null!;
        public DateOnly DataNascita { get; set; }
        public string Genere { get; set; } = null!;
        public string Indirizzo { get; set; } = null!;
        public string CittaResidenza { get; set; } = null!;
        public string? Telefono { get; set; }
        public string Email { get; set; } = null!;
        public string Password { get; set; } = null!;

        // Dati fornitore (obbligatori solo per questa registrazione)
        public string PartitaIvaFornitore { get; set; } = null!;
        public string Abbonamento { get; set; } = null!;
        public int CodServizio { get; set; }
    }
}
