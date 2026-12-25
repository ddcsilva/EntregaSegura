using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace EntregaSegura.Infra.Data.Contexts;

/// <summary>
/// O banco não guarda o fuso. Sem marcar a data como UTC na leitura, ela sairia da API sem o "Z"
/// e o navegador a interpretaria como horário local.
/// </summary>
internal sealed class UtcDateTimeConverter : ValueConverter<DateTime, DateTime>
{
    public UtcDateTimeConverter() : base(
        valor => valor.ToUniversalTime(),
        valor => DateTime.SpecifyKind(valor, DateTimeKind.Utc))
    { }
}
