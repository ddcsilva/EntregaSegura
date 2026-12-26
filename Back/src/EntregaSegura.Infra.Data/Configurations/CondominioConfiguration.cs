using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Infra.Data.Configurations;

public class CondominioConfiguration : IEntityTypeConfiguration<Condominio>
{
    public void Configure(EntityTypeBuilder<Condominio> builder)
    {
        builder.ToTable("TB_CONDOMINIOS");

        builder.HasKey(c => c.Id)
            .HasName("PK_CONDOMINIOS");

        builder.Property(c => c.Id)
            .HasColumnName("CND_ID")
            .HasColumnOrder(1)
            .ValueGeneratedOnAdd()
            .HasComment("Chave primária do condomínio");

        builder.Property(c => c.Nome)
            .HasColumnName("CND_NOME")
            .HasColumnOrder(2)
            .IsRequired()
            .HasColumnType("varchar(100)")
            .HasComment("Nome do condomínio");

        builder.Property(c => c.Cnpj)
            .HasColumnName("CND_CNPJ")
            .HasColumnOrder(3)
            .IsRequired()
            .HasColumnType("varchar(14)")
            .HasComment("CNPJ do condomínio");

        builder.Property(c => c.Telefone)
            .HasColumnName("CND_TELEFONE")
            .HasColumnOrder(4)
            .IsRequired()
            .HasColumnType("varchar(11)")
            .HasComment("Telefone do condomínio");

        builder.Property(c => c.Email)
            .HasColumnName("CND_EMAIL")
            .HasColumnOrder(5)
            .IsRequired()
            .HasColumnType("varchar(100)")
            .HasComment("E-mail do condomínio");

        builder.Property(e => e.Cep)
            .HasColumnName("CND_CEP")
            .HasColumnOrder(6)
            .IsRequired()
            .HasColumnType("varchar(8)")
            .HasComment("CEP do endereço do condomínio");

        builder.Property(e => e.Logradouro)
            .HasColumnName("CND_LOGRADOURO")
            .HasColumnOrder(7)
            .IsRequired()
            .HasColumnType("varchar(100)")
            .HasComment("Logradouro do endereço do condomínio");

        builder.Property(e => e.Numero)
            .HasColumnName("CND_NUMERO")
            .HasColumnOrder(8)
            .IsRequired()
            .HasColumnType("int")
            .HasComment("Número do endereço do condomínio");

        builder.Property(e => e.Bairro)
            .HasColumnName("CND_BAIRRO")
            .HasColumnOrder(9)
            .IsRequired()
            .HasColumnType("varchar(50)")
            .HasComment("Bairro do endereço do condomínio");

        builder.Property(e => e.Cidade)
            .HasColumnName("CND_CIDADE")
            .HasColumnOrder(10)
            .IsRequired()
            .HasColumnType("varchar(50)")
            .HasComment("Cidade do endereço do condomínio");

        builder.Property(e => e.Estado)
            .HasColumnName("CND_ESTADO")
            .HasColumnOrder(11)
            .IsRequired()
            .HasColumnType("varchar(2)")
            .HasComment("Estado do endereço do condomínio");

        builder.Property(c => c.QuantidadeUnidades)
            .HasColumnName("CND_QTD_UNIDADES")
            .HasColumnOrder(12)
            .IsRequired()
            .HasColumnType("int")
            .HasComment("Quantidade de unidades por andar");

        builder.Property(c => c.QuantidadeBlocos)
            .HasColumnName("CND_QTD_BLOCOS")
            .HasColumnOrder(13)
            .IsRequired()
            .HasColumnType("int")
            .HasComment("Quantidade de blocos do condomínio");

        builder.Property(c => c.QuantidadeAndares)
            .HasColumnName("CND_QTD_ANDARES")
            .HasColumnOrder(14)
            .IsRequired()
            .HasColumnType("int")
            .HasComment("Quantidade de andares por bloco");

        builder.Property(c => c.DiasParaAtraso).HasColumnName("CND_DIAS_ATRASO");
        builder.Property(c => c.HorasParaLembrete).HasColumnName("CND_HORAS_LEMBRETE");

        builder.ConfigurarDatasDeAuditoria("CND");

        builder.HasIndex(c => c.Cnpj)
            .HasDatabaseName("IX_CONDOMINIOS_CNPJ")
            .IsUnique();

        builder.HasIndex(c => c.Email)
            .HasDatabaseName("IX_CONDOMINIOS_EMAIL")
            .IsUnique();

        builder.HasIndex(c => c.Nome)
            .HasDatabaseName("IX_CONDOMINIOS_NOME")
            .IsUnique();
    }
}
