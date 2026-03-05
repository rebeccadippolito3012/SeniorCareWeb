namespace WebApplicationSenioCare.ModelsDto
{
    public class PrenotazioniUtenteDto
    {
        public int CodPrenotazione { get; set; }
        public DateTime DataErogazione { get; set; }
        public string? IndirizzoErogazione { get; set; }
        public string? EmailFamiliare { get; set; }
        public byte Stato { get; set; }
        public DateTime? ControProposta { get; set; }

        public string NomeServizio { get; set; }
        public string? Descrizione { get; set; }
        public string? Categoria { get; set; }

        public string NomeFornitore { get; set; }
        public string CognomeFornitore { get; set; }
        public string EmailFornitore { get; set; }
        public string CodiceFiscaleFornitore { get; set; }
    }
}
