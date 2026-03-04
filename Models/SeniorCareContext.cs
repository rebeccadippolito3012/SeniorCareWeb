using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace WebApplicationSenioCare.Models;

public partial class SeniorCareContext : DbContext
{
    public SeniorCareContext()
    {
    }

    public SeniorCareContext(DbContextOptions<SeniorCareContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Fornitore> Fornitores { get; set; }

    public virtual DbSet<Prenotazione> Prenotaziones { get; set; }

    public virtual DbSet<Servizio> Servizios { get; set; }

    public virtual DbSet<Utente> Utentes { get; set; }

    public virtual DbSet<Gestione> Gestioni { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        => optionsBuilder.UseSqlServer("Name=DefaultConnection");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Fornitore>(entity =>
        {
            entity.HasKey(e => e.CodiceFiscale);

            entity.ToTable("Fornitore");

            entity.HasIndex(e => e.PartitaIvaFornitore, "UQ_Fornitore_PartitaIVA")
                .IsUnique();

            entity.Property(e => e.CodiceFiscale)
                .HasMaxLength(16)
                .IsUnicode(false)
                .IsFixedLength()
                .HasColumnName("codiceFiscale");

            entity.Property(e => e.Abbonamento)
                .HasColumnName("abbonamento");

            entity.Property(e => e.PartitaIvaFornitore)
                .HasMaxLength(11)
                .IsUnicode(false)
                .IsFixedLength()
                .HasColumnName("partitaIvaFornitore");

            entity.HasOne(d => d.CodiceFiscaleNavigation)
                .WithOne(p => p.Fornitore)
                .HasForeignKey<Fornitore>(d => d.CodiceFiscale)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Fornitore_Utente");
        });

        modelBuilder.Entity<Prenotazione>(entity =>
        {
            entity.HasKey(e => e.CodPrenotazione);

            entity.ToTable("Prenotazione");

            entity.Property(e => e.CodPrenotazione).HasColumnName("codPrenotazione");
            entity.Property(e => e.CodServizio).HasColumnName("codServizio");
            entity.Property(e => e.CodiceFiscale)
                .HasMaxLength(16)
                .IsUnicode(false)
                .IsFixedLength()
                .HasColumnName("codiceFiscale");
            entity.Property(e => e.CodiceFiscaleFornitore)   // AGGIUNTO
                .HasMaxLength(16)
                .IsUnicode(false)
                .IsFixedLength()
                .HasColumnName("codiceFiscaleFornitore");
            entity.Property(e => e.DataErogazione)
                .HasColumnType("datetime")
                .HasColumnName("dataErogazione");
            entity.Property(e => e.EmailFamiliare)
                .HasMaxLength(100)
                .HasColumnName("emailFamiliare");
            entity.Property(e => e.IndirizzoErogazione)
                .HasMaxLength(150)
                .HasColumnName("indirizzoErogazione");
            entity.Property(e => e.ControProposta)           // AGGIUNTO (mancava)
                .HasColumnType("datetime")
                .HasColumnName("controProposta");
            entity.Property(e => e.Stato)
                .HasColumnName("stato")
                .HasConversion<byte>();

            // RIMOSSA: FK diretta verso Servizio
            // AGGIUNTA: FK composita verso Gestione
            entity.HasOne(d => d.GestioneNavigation)
                .WithMany(g => g.Prenotaziones)
                .HasForeignKey(d => new { d.CodiceFiscaleFornitore, d.CodServizio })
                .OnDelete(DeleteBehavior.NoAction)
                .HasConstraintName("FK_Prenotazione_Gestione");

            entity.HasOne(d => d.CodiceFiscaleNavigation)
                .WithMany(p => p.Prenotaziones)
                .HasForeignKey(d => d.CodiceFiscale)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_Prenotazione_Utente");
        });

        modelBuilder.Entity<Servizio>(entity =>
        {
            entity.HasKey(e => e.CodServizio);

            entity.ToTable("Servizio");

            entity.Property(e => e.CodServizio).HasColumnName("codServizio");
            entity.Property(e => e.Categoria)
                .HasMaxLength(50)
                .HasColumnName("categoria");
            entity.Property(e => e.CittaErogazione)
                .HasMaxLength(50)
                .HasColumnName("cittaErogazione");
            entity.Property(e => e.Descrizione)
                .HasMaxLength(500)
                .HasColumnName("descrizione");
            entity.Property(e => e.DurataStimata).HasColumnName("durataStimata");
            entity.Property(e => e.Nome)
                .HasMaxLength(100)
                .HasColumnName("nome");
            entity.Property(e => e.TariffaBase)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("tariffaBase");
        });

        modelBuilder.Entity<Utente>(entity =>
        {
            entity.HasKey(e => e.CodiceFiscale);

            entity.ToTable("Utente");

            entity.HasIndex(e => e.Email, "UQ_Utente_Email").IsUnique();

            entity.Property(e => e.CodiceFiscale)
                .HasMaxLength(16)
                .IsUnicode(false)
                .IsFixedLength()
                .HasColumnName("codiceFiscale");
            entity.Property(e => e.CittaResidenza)
                .HasMaxLength(50)
                .HasColumnName("cittaResidenza");
            entity.Property(e => e.Cognome)
                .HasMaxLength(50)
                .HasColumnName("cognome");
            entity.Property(e => e.DataNascita).HasColumnName("dataNascita");
            entity.Property(e => e.Email)
                .HasMaxLength(100)
                .HasColumnName("email");
            entity.Property(e => e.Genere)
                .HasMaxLength(1)
                .IsUnicode(false)
                .IsFixedLength()
                .HasColumnName("genere");
            entity.Property(e => e.Indirizzo)
                .HasMaxLength(100)
                .HasColumnName("indirizzo");
            entity.Property(e => e.Nome)
                .HasMaxLength(50)
                .HasColumnName("nome");
            entity.Property(e => e.PasswordHash)
                .HasMaxLength(255)
                .HasColumnName("passwordHash");
            entity.Property(e => e.Telefono)
                .HasMaxLength(20)
                .HasColumnName("telefono");
        });

        modelBuilder.Entity<Gestione>(entity =>
        {
            entity.ToTable("Gestione");

            entity.HasKey(e => new { e.CodiceFiscaleFornitore, e.CodServizio });

            entity.Property(e => e.CodiceFiscaleFornitore)
                .HasMaxLength(16)
                .IsUnicode(false)
                .IsFixedLength()
                .HasColumnName("codiceFiscaleFornitore");

            entity.Property(e => e.CodServizio)
                .HasColumnName("codServizio");

            entity.HasOne(d => d.CodiceFiscaleFornitoreNavigation)
                .WithMany(p => p.Gestioni)
                .HasForeignKey(d => d.CodiceFiscaleFornitore)
                .HasConstraintName("FK_Gestione_Fornitore");

            entity.HasOne(d => d.CodServizioNavigation)
                .WithMany(p => p.Gestioni)
                .HasForeignKey(d => d.CodServizio)
                .HasConstraintName("FK_Gestione_Servizio");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
