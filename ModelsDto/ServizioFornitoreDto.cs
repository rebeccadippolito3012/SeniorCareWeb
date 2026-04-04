namespace WebApplicationSenioCare.ModelsDto
{
    public class ServizioFornitoreDto
    {
        public int codServizio { get; set; }

        public string NomeServizio { get; set; } = null!;

        public string? descrizione { get; set; }

        public string categoria { get; set; } = null!;
        
        public string cittaErogazione { get; set; } = null!;

        public decimal tariffaBase { get; set; }

        public int durataStimata { get; set; }

        public string NomeFornitore { get; set; } = null!;

        public string CognomeFornitore { get; set; } = null!;

        public string EmailFornitore { get; set; } = null!;

        public string TelefonoFornitore { get; set; } = null!;

        public string CodiceFiscaleFornitore { get; set; } = null!;
    }
}
