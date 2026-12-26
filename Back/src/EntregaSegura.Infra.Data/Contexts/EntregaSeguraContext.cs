using Microsoft.EntityFrameworkCore;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Infra.Data.Contexts;

public class EntregaSeguraContext : DbContext
{
    private readonly TimeProvider _relogio;

    public EntregaSeguraContext(DbContextOptions<EntregaSeguraContext> options, TimeProvider relogio) : base(options)
    {
        _relogio = relogio;
    }

    public DbSet<Condominio> Condominios => Set<Condominio>();
    public DbSet<Unidade> Unidades => Set<Unidade>();
    public DbSet<Pessoa> Pessoas => Set<Pessoa>();
    public DbSet<Morador> Moradores => Set<Morador>();
    public DbSet<Funcionario> Funcionarios => Set<Funcionario>();
    public DbSet<Transportadora> Transportadoras => Set<Transportadora>();
    public DbSet<Entrega> Entregas => Set<Entrega>();
    public DbSet<Usuario> Usuarios => Set<Usuario>();

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        PreencherDatasDeAuditoria();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        PreencherDatasDeAuditoria();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<DateTime>().HaveConversion<UtcDateTimeConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.Entity<AutorizacaoRetirada>(a =>
        {
            a.ToTable("TB_AUTORIZACOES_RETIRADA");
            a.Property(x => x.Token).HasMaxLength(64);
            a.HasIndex(x => x.Token).IsUnique().HasFilter("[Token] IS NOT NULL");
            a.HasIndex(x => new { x.MoradorId, x.ExpiraEm });
        });

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(EntregaSeguraContext).Assembly);
    }

    private void PreencherDatasDeAuditoria()
    {
        var agora = _relogio.GetUtcNow().UtcDateTime;

        foreach (var registro in ChangeTracker.Entries<EntityBase>())
        {
            if (registro.State == EntityState.Added)
                registro.Property(e => e.DataCriacao).CurrentValue = agora;

            if (registro.State is EntityState.Added or EntityState.Modified)
                registro.Property(e => e.DataAtualizacao).CurrentValue = agora;
        }
    }
}
