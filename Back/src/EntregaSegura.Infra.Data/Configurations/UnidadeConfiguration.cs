using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Infra.Data.Configurations;

public class UnidadeConfiguration : IEntityTypeConfiguration<Unidade>
{
    public void Configure(EntityTypeBuilder<Unidade> builder)
    {
        builder.ToTable("TB_UNIDADES");

        builder.HasKey(u => u.Id)
            .HasName("PK_UNIDADES");

        builder.Property(u => u.Id)
            .HasColumnName("UND_ID")
            .HasColumnOrder(1)
            .ValueGeneratedOnAdd()
            .HasComment("Chave primária da unidade");

        builder.Property(u => u.CondominioId)
            .HasColumnName("CON_ID")
            .HasColumnOrder(2)
            .IsRequired()
            .HasComment("Chave estrangeira do condomínio");

        builder.Property(u => u.Numero)
            .HasColumnName("UND_NUMERO")
            .HasColumnOrder(3)
            .IsRequired()
            .HasColumnType("int")
            .HasComment("Número da unidade");

        builder.Property(u => u.Andar)
            .HasColumnName("UND_ANDAR")
            .HasColumnOrder(4)
            .IsRequired()
            .HasColumnType("int")
            .HasComment("Andar da unidade");

        builder.Property(u => u.Bloco)
            .HasColumnName("UND_BLOCO")
            .HasColumnOrder(5)
            .IsRequired()
            .HasColumnType("int")
            .HasComment("Bloco da unidade");

        builder.ConfigurarDatasDeAuditoria("UND");

        builder.HasOne(u => u.Condominio)
            .WithMany(c => c.Unidades)
            .HasForeignKey(u => u.CondominioId)
            .HasConstraintName("FK_UNIDADES_CONDOMINIOS")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(u => new { u.CondominioId, u.Bloco, u.Andar, u.Numero })
            .HasDatabaseName("IX_UNIDADES_CONDOMINIO_BLOCO_ANDAR_NUMERO")
            .IsUnique();
    }
}