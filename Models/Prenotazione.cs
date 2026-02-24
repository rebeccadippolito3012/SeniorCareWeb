using System;
using System.Collections.Generic;

namespace WebApplicationSenioCare.Models;

public partial class Prenotazione
{
    public int CodPrenotazione { get; set; }

    public bool Disponibilita { get; set; }

    public DateTime DataErogazione { get; set; }

    public string IndirizzoErogazione { get; set; } = null!;

    public string? EmailFamiliare { get; set; }

    public StatoPrenotazione Stato { get; set; }

    public int CodServizio { get; set; }

    public string CodiceFiscale { get; set; } = null!;

    public virtual Servizio CodServizioNavigation { get; set; } = null!;

    public virtual Utente CodiceFiscaleNavigation { get; set; } = null!;
}
