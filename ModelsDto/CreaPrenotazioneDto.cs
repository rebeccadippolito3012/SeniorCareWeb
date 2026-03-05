namespace WebApplicationSenioCare.ModelsDto
{
    public class CreaPrenotazioneDto
    {
        public DateTime DataErogazione { get; set; }
        public string IndirizzoErogazione { get; set; }
        public string EmailFamiliare { get; set; }
        public int CodServizio { get; set; }
        public string CodiceFiscaleFornitore { get; set; }
    }
}
