namespace WebApplicationSenioCare.ModelsDto
{
    public class UtenteDto
    {
        public string CodiceFiscale { get; set; }   // opzionale se vuoi sempre prenderlo dal token
        public string Nome { get; set; }
        public string Cognome { get; set; }
        public DateOnly DataNascita { get; set; }
        public string Genere { get; set; }
        public string Indirizzo { get; set; }
        public string CittaResidenza { get; set; }
        public string Telefono { get; set; }
        public string Email { get; set; }
    }
}