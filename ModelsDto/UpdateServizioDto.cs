namespace WebApplicationSenioCare.ModelsDto
{
    public class UpdateServizioDto
    {
        public string? Nome { get; set; }
        public string? Descrizione { get; set; }
        public string? Categoria { get; set; }
        public string? Citta { get; set; }
        public decimal? TariffaBase { get; set; }
        public int? DurataStimata { get; set; }
    }
}
