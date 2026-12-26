using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Infra.Data.Configurations;

public class EntregaConfiguration : IEntityTypeConfiguration<Entrega>
{
    public void Configure(EntityTypeBuilder<Entrega> builder)
    {
        builder.ToTable("TB_ENTREGAS");

        builder.Property(e => e.Versao).IsConcurrencyToken();
        builder.Property(e => e.PortariaId).IsConcurrencyToken();
        builder.HasOne(e => e.Portaria).WithMany().HasForeignKey(e => e.PortariaId).OnDelete(DeleteBehavior.Restrict);
        builder.HasIndex(e => new { e.PortariaId, e.UnidadeOrigemId, e.Status });
        builder.HasMany(e => e.Autorizacoes).WithOne().HasForeignKey(a => a.EntregaId);
        builder.OwnsMany(e => e.Correcoes, c =>
        {
            c.ToTable("TB_CORRECOES_DESTINO");
            c.Property<int>("Id").ValueGeneratedOnAdd();
            c.HasKey("Id");
        });

        builder.HasKey(e => e.Id)
            .HasName("PK_ENTREGAS");

        builder.Property(e => e.Id)
            .HasColumnName("ETG_ID")
            .HasColumnOrder(1)
            .ValueGeneratedOnAdd()
            .HasComment("Chave primária da entrega");

        builder.Property(e => e.TransportadoraId)
            .HasColumnName("TRA_ID")
            .HasColumnOrder(2)
            .IsRequired()
            .HasComment("Chave estrangeira da transportadora");

        builder.Property(e => e.FuncionarioId)
            .HasColumnName("FUN_ID")
            .HasColumnOrder(3)
            .IsRequired()
            .HasComment("Chave estrangeira do funcionário");

        builder.Property(e => e.MoradorId)
            .HasColumnName("MOR_ID")
            .HasColumnOrder(4)
            .IsRequired()
            .HasComment("Chave estrangeira do morador");

        builder.Property(e => e.DataRecebimento)
            .HasColumnName("ETG_DATA_RECEBIMENTO")
            .HasColumnOrder(5)
            .IsRequired()
            .HasComment("Data de recebimento da entrega");

        builder.Property(e => e.DataRetirada)
            .HasColumnName("ETG_DATA_RETIRADA")
            .HasColumnOrder(6)
            .HasComment("Data e hora da retirada da entrega, em UTC");

        builder.Property(e => e.Descricao)
            .HasColumnName("ETG_DESCRICAO")
            .HasColumnOrder(7)
            .IsRequired()
            .HasColumnType("varchar(100)")
            .HasComment("Descrição da entrega");

        builder.Property(e => e.Status)
            .HasColumnName("ETG_STATUS")
            .HasColumnOrder(8)
            .IsRequired()
            // Impede que duas requisições simultâneas partam do mesmo status (ex.: notificar e retirar)
            .IsConcurrencyToken()
            .HasComment("Status da entrega");

        // A reserva é gravada antes do SMTP. Um concorrente com dados antigos não pode sobrescrevê-la.
        builder.Property(e => e.InicioEnvio).HasColumnName("ETG_INICIO_ENVIO").IsConcurrencyToken();
        builder.Property(e => e.MoradorId).IsConcurrencyToken();
        builder.HasIndex(e => new { e.Status, e.DataNotificacao });

        builder.Property(e => e.DataNotificacao)
            .IsConcurrencyToken()
            .HasColumnName("ETG_DATA_NOTIFICACAO")
            .HasColumnOrder(9)
            .HasComment("Data e hora da última notificação da entrega, em UTC");

        builder.Property(e => e.Observacoes)
            .HasColumnName("ETG_OBSERVACOES")
            .HasColumnOrder(10)
            .HasColumnType("varchar(300)")
            .HasComment("Observações adicionais sobre a entrega");

        builder.Property(e => e.CodigoRetirada)
            .HasColumnName("ETG_CODIGO_RETIRADA")
            .HasColumnOrder(11)
            .IsRequired()
            .HasColumnType("varchar(6)")
            .HasComment("Código numérico de 6 dígitos para retirada da entrega");

        builder.Property(e => e.RetiradoPor)
            .HasColumnName("ETG_RETIRADO_POR")
            .HasColumnOrder(12)
            .HasColumnType("varchar(100)")
            .HasComment("Nome da pessoa que retirou a entrega");

        builder.Property(e => e.FuncionarioRetiradaId)
            .HasColumnName("FUN_RETIRADA_ID")
            .HasColumnOrder(13)
            .HasComment("Chave estrangeira do funcionário que efetuou a entrega na retirada");

        builder.ConfigurarDatasDeAuditoria("ETG");

        // Uma entrega pertence a apenas uma transportadora e uma transportadora pode ter várias entregas
        builder.HasOne(e => e.Transportadora)
            .WithMany(t => t.Entregas)
            .HasForeignKey(e => e.TransportadoraId)
            .HasConstraintName("FK_ENTREGA_TRANSPORTADORA")
            .OnDelete(DeleteBehavior.Restrict);

        // Uma entrega pertence a apenas um morador e um morador pode ter várias entregas
        builder.HasOne(e => e.Morador)
            .WithMany(m => m.Entregas)
            .HasForeignKey(e => e.MoradorId)
            .HasConstraintName("FK_ENTREGA_MORADOR")
            .OnDelete(DeleteBehavior.Restrict);

        // Uma entrega é recebida por um funcionário e um funcionário pode receber várias entregas
        builder.HasOne(e => e.Funcionario)
            .WithMany(f => f.Entregas)
            .HasForeignKey(e => e.FuncionarioId)
            .HasConstraintName("FK_ENTREGA_FUNCIONARIO")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(e => e.FuncionarioRetirada)
            .WithMany()
            .HasForeignKey(e => e.FuncionarioRetiradaId)
            .HasConstraintName("FK_ENTREGA_FUNCIONARIO_RETIRADA")
            .OnDelete(DeleteBehavior.Restrict);
    }
}
