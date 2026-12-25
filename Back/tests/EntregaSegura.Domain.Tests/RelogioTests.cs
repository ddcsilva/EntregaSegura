using EntregaSegura.Domain.Common;
using FluentAssertions;

namespace EntregaSegura.Domain.Tests;

public class RelogioTests
{
    [Theory]
    [InlineData("2026-08-10T23:30:00Z", 10)]
    [InlineData("2026-08-11T01:00:00Z", 10)]
    [InlineData("2026-08-11T03:00:00Z", 11)]
    public void Hoje_Deve_Seguir_O_Horario_De_Brasilia(string instanteUtc, int diaEsperado)
    {
        var relogio = new RelogioFixo(DateTimeOffset.Parse(instanteUtc));

        relogio.ObterDataDeHoje().Should().Be(new DateOnly(2026, 8, diaEsperado));
    }

    private sealed class RelogioFixo(DateTimeOffset agora) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => agora;
    }
}
