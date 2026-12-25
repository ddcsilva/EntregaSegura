using EntregaSegura.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EntregaSegura.Infra.Data.Configurations;

internal static class ConfiguracaoComumExtensions
{
    private const int OrdemDasColunasDeAuditoria = 100;

    public static void ConfigurarDatasDeAuditoria<TEntity>(this EntityTypeBuilder<TEntity> builder, string prefixoDaTabela)
        where TEntity : EntityBase
    {
        builder.Property(e => e.DataCriacao)
            .HasColumnName($"{prefixoDaTabela}_DATA_CRIACAO")
            .HasColumnOrder(OrdemDasColunasDeAuditoria)
            .IsRequired()
            .HasComment("Data de criação do registro, em UTC")
            .Metadata.SetAfterSaveBehavior(PropertySaveBehavior.Throw);

        builder.Property(e => e.DataAtualizacao)
            .HasColumnName($"{prefixoDaTabela}_DATA_ATUALIZACAO")
            .HasColumnOrder(OrdemDasColunasDeAuditoria + 1)
            .IsRequired()
            .HasComment("Data da última atualização do registro, em UTC");
    }
}
