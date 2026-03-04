using System;
using System.Collections.Generic;
namespace WebApplicationSenioCare.Models;

public partial class Prenotazione
{
    public int CodPrenotazione { get; set; }
    public DateTime DataErogazione { get; set; }
    public string IndirizzoErogazione { get; set; } = null!;
    public string? EmailFamiliare { get; set; }
    public EnumStatoPrenotazione Stato { get; set; }
    public int CodServizio { get; set; }
    public string CodiceFiscale { get; set; } = null!;
    public DateTime? ControProposta { get; set; }
    public string CodiceFiscaleFornitore { get; set; } = null!;  // AGGIUNTO

    // Navigation properties
    public virtual Gestione GestioneNavigation { get; set; } = null!;  // FK composita → Gestione
    public virtual Utente CodiceFiscaleNavigation { get; set; } = null!;
}