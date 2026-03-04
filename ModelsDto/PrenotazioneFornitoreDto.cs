using System;

namespace WebApplicationSenioCare.ModelsDto
{
    public class PrenotazioneFornitoreDto
    {
        public int CodPrenotazione { get; set; }
        public DateTime DataErogazione { get; set; }
        public string? IndirizzoErogazione { get; set; }
        public string? EmailFamiliare { get; set; }

        public byte Stato { get; set; }
        public DateTime? ControProposta { get; set; }

        public int CodServizio { get; set; }
        public string? NomeServizio { get; set; }

        public string CodiceFiscale { get; set; } = null!; //Codice fiscale Utente
        public string? NomeUtente { get; set; }
        public string? CognomeUtente { get; set; }
        public string? Email { get; set; }
    }
}