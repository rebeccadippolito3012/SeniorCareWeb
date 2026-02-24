namespace WebApplicationSenioCare.Models
{
    public partial class Gestione
    {
        public string CodiceFiscaleFornitore { get; set; } = null!;

        public int CodServizio { get; set; }

        public virtual Fornitore CodiceFiscaleFornitoreNavigation { get; set; } = null!;

        public virtual Servizio CodServizioNavigation { get; set; } = null!;
    }
}
