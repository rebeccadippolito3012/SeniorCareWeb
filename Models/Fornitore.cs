using System;
using System.Collections.Generic;

namespace WebApplicationSenioCare.Models;

public partial class Fornitore
{
    public string PartitaIvaFornitore { get; set; } = null!;

    public bool Abbonamento { get; set; }

    public string CodiceFiscale { get; set; } = null!;

    // Navigazione verso Utente
    public virtual Utente CodiceFiscaleNavigation { get; set; } = null!;

    // relazione N-N tramite Gestione
    public virtual ICollection<Gestione> Gestioni { get; set; } = new List<Gestione>();
}