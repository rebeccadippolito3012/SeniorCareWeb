namespace WebApplicationSenioCare.ModelsDto
{
    public class PrenotazioniOrdinateDto
    {
        public int CodPrenotazione { get; set; }
        public DateTime DataErogazione { get; set; }
        public string IndirizzoErogazione { get; set; }
        public string EmailFamiliare { get; set; }
        public byte Stato { get; set; }
        public DateTime? ControProposta { get; set; }

        public string NomeServizio { get; set; }
        public string Descrizione { get; set; }
        public string Categoria { get; set; }

        public string NomeCliente { get; set; }
        public string Cognome { get; set; }
        public string Email { get; set; }
        public string CodiceFiscale { get; set; }
    }
}
