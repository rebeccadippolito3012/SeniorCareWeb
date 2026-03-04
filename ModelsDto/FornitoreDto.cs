namespace WebApplicationSenioCare.ModelsDto
{
    public class FornitoreDto
    {
        // Utente
        public string CodiceFiscale { get; set; } = null!;
        public string? Nome { get; set; }
        public string? Cognome { get; set; }
        public DateTime? DataNascita { get; set; }
        public string? Genere { get; set; }
        public string? Indirizzo { get; set; }
        public string? CittaResidenza { get; set; }
        public string? Telefono { get; set; }
        public string? Email { get; set; }

        // Fornitore
        public string? PartitaIvaFornitore { get; set; }
        public Boolean? Abbonamento { get; set; }
    }
}
