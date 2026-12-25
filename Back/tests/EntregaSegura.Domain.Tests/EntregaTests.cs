using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Validations;
using FluentAssertions;

namespace EntregaSegura.Domain.Tests;

public class EntregaTests
{
    private static readonly DateOnly Hoje = new(2026, 8, 10);

    [Fact]
    public void Nova_Entrega_Deve_Comecar_Como_Recebida_E_Pode_Ser_Removida()
    {
        var entrega = Criar();

        entrega.Status.Should().Be(StatusEntrega.Recebida);
        entrega.PodeSerRemovida.Should().BeTrue();
    }

    [Fact]
    public void Entrega_Notificada_Nao_Pode_Ser_Removida()
    {
        var entrega = Criar();
        entrega.MarcarComoNotificada();

        entrega.PodeSerRemovida.Should().BeFalse();
    }

    [Fact]
    public void Retirada_Deve_Registrar_O_Instante()
    {
        var instante = new DateTime(2026, 8, 10, 15, 30, 0, DateTimeKind.Utc);
        var entrega = Criar();

        entrega.ConfirmarRetirada(instante);

        entrega.Status.Should().Be(StatusEntrega.Retirada);
        entrega.DataRetirada.Should().Be(instante);
    }

    [Fact]
    public void Entrega_Retirada_Nao_Pode_Ser_Alterada_Notificada_Nem_Retirada_De_Novo()
    {
        var entrega = Criar();
        entrega.ConfirmarRetirada(DateTime.UtcNow);

        entrega.Invoking(e => e.MarcarComoNotificada()).Should().Throw<InvalidOperationException>();
        entrega.Invoking(e => e.ConfirmarRetirada(DateTime.UtcNow)).Should().Throw<InvalidOperationException>();
        entrega.Invoking(e => e.Atualizar("Outra", Hoje, 1, 1)).Should().Throw<InvalidOperationException>();
    }

    [Fact]
    public void Trocar_O_Morador_Deve_Exigir_Nova_Notificacao()
    {
        var entrega = Criar(moradorId: 1);
        entrega.MarcarComoNotificada();

        entrega.Atualizar("Caixa", Hoje, transportadoraId: 1, moradorId: 2);

        entrega.Status.Should().Be(StatusEntrega.Recebida);
    }

    [Fact]
    public void Corrigir_A_Descricao_Deve_Manter_O_Status()
    {
        var entrega = Criar(moradorId: 1);
        entrega.MarcarComoNotificada();

        entrega.Atualizar("Caixa grande", Hoje, transportadoraId: 1, moradorId: 1);

        entrega.Status.Should().Be(StatusEntrega.Notificada);
    }

    [Theory]
    [InlineData(0, true)]
    [InlineData(1, false)]
    public void Recebimento_Pode_Ser_Hoje_Mas_Nao_No_Futuro(int dias, bool esperado)
    {
        var entrega = Criar(dataRecebimento: Hoje.AddDays(dias));

        new EntregaValidator(Hoje).Validate(entrega).IsValid.Should().Be(esperado);
    }

    private static Entrega Criar(int moradorId = 1, DateOnly? dataRecebimento = null)
    {
        return new Entrega("Caixa", dataRecebimento ?? Hoje, transportadoraId: 1, moradorId, funcionarioId: 1);
    }
}
