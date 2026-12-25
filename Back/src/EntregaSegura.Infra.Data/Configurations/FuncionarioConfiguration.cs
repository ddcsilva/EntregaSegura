using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Infra.Data.Configurations;

public class FuncionarioConfiguration : IEntityTypeConfiguration<Funcionario>
{
    public void Configure(EntityTypeBuilder<Funcionario> builder)
    {
        builder.ToTable("TB_FUNCIONARIOS");

        builder.HasKey(f => f.Id)
            .HasName("PK_FUNCIONARIOS");

        builder.Property(f => f.Id)
            .HasColumnName("FUN_ID")
            .HasColumnOrder(1)
            .ValueGeneratedOnAdd()
            .HasComment("Chave primária do funcionário");

        builder.Property(f => f.DataAdmissao)
            .HasColumnName("FUN_DATA_ADMISSAO")
            .HasColumnOrder(2)
            .IsRequired()
            .HasComment("Data de admissão do funcionário");

        builder.Property(f => f.DataDemissao)
            .HasColumnName("FUN_DATA_DEMISSAO")
            .HasColumnOrder(3)
            .HasComment("Data de demissão do funcionário");

        builder.Property(f => f.Cargo)
            .HasColumnName("FUN_CARGO")
            .HasColumnOrder(4)
            .IsRequired()
            .HasComment("Cargo do funcionário");

        builder.Property(f => f.PessoaId)
            .HasColumnName("FUN_PESSOA_ID")
            .HasColumnOrder(5)
            .IsRequired()
            .HasComment("Chave estrangeira da pessoa");

        builder.ConfigurarDatasDeAuditoria("FUN");

        builder.Property(f => f.CondominioId)
            .HasColumnName("FUN_CONDOMINIO_ID")
            .HasColumnOrder(8)
            .IsRequired()
            .HasComment("Chave estrangeira do condomínio");

        builder.HasOne(f => f.Condominio)
            .WithMany(c => c.Funcionarios)
            .HasForeignKey(f => f.CondominioId)
            .HasConstraintName("FK_FUNCIONARIO_CONDOMINIO")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(f => f.Pessoa)
            .WithOne()
            .HasForeignKey<Funcionario>(f => f.PessoaId)
            .HasConstraintName("FK_FUNCIONARIOS_PESSOA")
            .OnDelete(DeleteBehavior.Restrict);
    }
}