using EntregaSegura.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EntregaSegura.Infra.Data.Configurations;

public class AvisoEntregaConfiguration : IEntityTypeConfiguration<AvisoEntrega>
{
    public void Configure(EntityTypeBuilder<AvisoEntrega> builder)
    {
        builder.ToTable("TB_AVISOS_ENTREGA");
        builder.HasKey(a => a.Id);
        builder.Property(a => a.Id).HasColumnName("AVI_ID");
        builder.Property(a => a.EntregaId).HasColumnName("ETG_ID");
        builder.Property(a => a.MoradorId).HasColumnName("MOR_ID");
        builder.Property(a => a.Tipo).HasColumnName("AVI_TIPO");
        builder.Property(a => a.Instante).HasColumnName("AVI_INSTANTE");
        builder.Property(a => a.Enviado).HasColumnName("AVI_ENVIADO");
        builder.ConfigurarDatasDeAuditoria("AVI");

        builder.HasOne<Entrega>().WithMany(e => e.Avisos).HasForeignKey(a => a.EntregaId);
        builder.HasIndex(a => new { a.EntregaId, a.MoradorId }).IsUnique()
            .HasFilter($"[AVI_TIPO] = {(int)TipoAviso.Lembrete}");
        builder.HasIndex(a => new { a.EntregaId, a.Instante });
    }
}
