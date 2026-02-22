using System;
using System.Collections.Generic;

namespace WebApplicationSenioCare.Models;

public partial class Fornitore
{
    public string PartitaIvaFornitore { get; set; } = null!;

    public string Abbonamento { get; set; } = null!;

    public string CodiceFiscale { get; set; } = null!;

    public int CodServizio { get; set; }

    public virtual Servizio CodServizioNavigation { get; set; } = null!;

    public virtual Utente CodiceFiscaleNavigation { get; set; } = null!;
}
