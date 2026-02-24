using System;
using System.Collections.Generic;

namespace WebApplicationSenioCare.Models;

public partial class Servizio
{
    public int CodServizio { get; set; }

    public string Nome { get; set; } = null!;

    public string? Descrizione { get; set; }

    public string Categoria { get; set; } = null!;

    public string CittaErogazione { get; set; } = null!;

    public decimal TariffaBase { get; set; }

    public int DurataStimata { get; set; }

    public decimal? Recensione { get; set; }

    // Nuova relazione N-N tramite Gestione
    public virtual ICollection<Gestione> Gestioni { get; set; } = new List<Gestione>();

    public virtual ICollection<Prenotazione> Prenotaziones { get; set; } = new List<Prenotazione>();
}
