namespace WebApplicationSenioCare.Models;

public partial class Gestione
{
    public string CodiceFiscaleFornitore { get; set; } = null!;
    public int CodServizio { get; set; }

    public virtual Fornitore CodiceFiscaleFornitoreNavigation { get; set; } = null!;
    public virtual Servizio CodServizioNavigation { get; set; } = null!;

    //Perchè una gestione può avere n prenotazioni, mentre una prenotazione fa riferimento a una gestione 1 a n
    public virtual ICollection<Prenotazione> Prenotaziones { get; set; } = new List<Prenotazione>(); // AGGIUNTO
}
