namespace WebApplicationSenioCare.ModelsDto
{
    public class ServizioDto
    {
        public int CodServizio { get; set; }

        public string NomeServizio { get; set; } = null!;

        public string? Descrizione { get; set; }

        public string Categoria { get; set; } = null!;

        public string CittaErogazione { get; set; } = null!;

        public decimal TariffaBase { get; set; }

        public int DurataStimata { get; set; }
    }
}
