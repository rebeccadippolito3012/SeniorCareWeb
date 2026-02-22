using System;
using System.Collections.Generic;

namespace WebApplicationSenioCare.Models;

public partial class Utente
{
    public string CodiceFiscale { get; set; } = null!;

    public string Nome { get; set; } = null!;

    public string Cognome { get; set; } = null!;

    public DateOnly DataNascita { get; set; }

    public string Genere { get; set; } = null!;

    public string Indirizzo { get; set; } = null!;

    public string CittaResidenza { get; set; } = null!;

    public string? Telefono { get; set; }

    public string PasswordHash { get; set; } = null!;

    public string Email { get; set; } = null!;

    public virtual Fornitore? Fornitore { get; set; }

    public virtual ICollection<Prenotazione> Prenotaziones { get; set; } = new List<Prenotazione>();
}
