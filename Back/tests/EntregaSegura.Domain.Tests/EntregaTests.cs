using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Validations;
using FluentAssertions;

namespace EntregaSegura.Domain.Tests;

public class EntregaTests
{
    private static readonly DateOnly Hoje = new(2026, 8, 10);

    [Fact]
    public void Nova_Entrega_Deve_Comecar_Como_Recebida_Com_Codigo_De_Seis_Digitos()
    {
        var entrega = Criar(observacoes: "  Frágil  ");

        entrega.Status.Should().Be(StatusEntrega.Recebida);
        entrega.PodeSerRemovida.Should().BeTrue();
        entrega.Observacoes.Should().Be("Frágil");
        entrega.CodigoRetirada.Should().MatchRegex(@"^\d{6}$");
    }

    [Fact]
    public void Entrega_Notificada_Nao_Pode_Ser_Removida_E_Registra_Instante()
    {
        var instante = new DateTime(2026, 8, 10, 14, 0, 0, DateTimeKind.Utc);
        var entrega = Criar();
        entrega.MarcarComoNotificada(instante);

        entrega.PodeSerRemovida.Should().BeFalse();
        entrega.DataNotificacao.Should().Be(instante);
    }

    [Fact]
    public void Retirada_Deve_Registrar_O_Instante_Quem_Retirou_E_Funcionario()
    {
        var instante = new DateTime(2026, 8, 10, 15, 30, 0, DateTimeKind.Utc);
        var entrega = Criar();

        entrega.ConfirmarRetirada(instante, "  Ana Souza  ", funcionarioRetiradaId: 7);

        entrega.Status.Should().Be(StatusEntrega.Retirada);
        entrega.DataRetirada.Should().Be(instante);
        entrega.RetiradoPor.Should().Be("Ana Souza");
        entrega.FuncionarioRetiradaId.Should().Be(7);
    }

    [Fact]
    public void Entrega_Retirada_Nao_Pode_Ser_Alterada_Notificada_Nem_Retirada_De_Novo()
    {
        var entrega = Criar();
        entrega.ConfirmarRetirada(DateTime.UtcNow);

        entrega.Invoking(e => e.MarcarComoNotificada(DateTime.UtcNow)).Should().Throw<InvalidOperationException>();
        entrega.Invoking(e => e.ConfirmarRetirada(DateTime.UtcNow)).Should().Throw<InvalidOperationException>();
        entrega.Invoking(e => e.Atualizar("Outra", Hoje, 1, 1)).Should().Throw<InvalidOperationException>();
    }

    [Fact]
    public void Trocar_O_Morador_Deve_Exigir_Nova_Notificacao_E_Limpar_Notificacao_Anterior()
    {
        var entrega = Criar(moradorId: 1);
        entrega.MarcarComoNotificada(DateTime.UtcNow);

        entrega.Atualizar("Caixa", Hoje, transportadoraId: 1, moradorId: 2);

        entrega.Status.Should().Be(StatusEntrega.Recebida);
        entrega.DataNotificacao.Should().BeNull();
    }

    [Fact]
    public void Corrigir_A_Descricao_Deve_Manter_O_Status_E_Codigo()
    {
        var entrega = Criar(moradorId: 1);
        var codigoOriginal = entrega.CodigoRetirada;
        entrega.MarcarComoNotificada(DateTime.UtcNow);

        entrega.Atualizar("Caixa grande", Hoje, transportadoraId: 1, moradorId: 1, "Deixar na recepção");

        entrega.Status.Should().Be(StatusEntrega.Notificada);
        entrega.CodigoRetirada.Should().Be(codigoOriginal);
        entrega.Observacoes.Should().Be("Deixar na recepção");
    }

    [Theory]
    [InlineData(0, true)]
    [InlineData(1, false)]
    public void Recebimento_Pode_Ser_Hoje_Mas_Nao_No_Futuro(int dias, bool esperado)
    {
        var entrega = Criar(dataRecebimento: Hoje.AddDays(dias));

        new EntregaValidator(Hoje).Validate(entrega).IsValid.Should().Be(esperado);
    }

    [Fact]
    public void Observacoes_Acima_De_300_Caracteres_Devem_Ser_Invalidas()
    {
        var entrega = Criar(observacoes: new string('a', 301));

        new EntregaValidator(Hoje).Validate(entrega).IsValid.Should().BeFalse();
    }

    [Fact]
    public void Codigo_De_Retirada_Deve_Conferir_Quando_Informado()
    {
        var entrega = Criar();

        entrega.CodigoConferido(null).Should().BeFalse();
        entrega.CodigoConferido("   ").Should().BeFalse();
        entrega.CodigoConferido(entrega.CodigoRetirada).Should().BeTrue();
        entrega.CodigoConferido("xxxxxx").Should().BeFalse();
    }

    private static Entrega Criar(int moradorId = 1, DateOnly? dataRecebimento = null, string observacoes = null)
    {
        return new Entrega("Caixa", dataRecebimento ?? Hoje, transportadoraId: 1, moradorId, funcionarioId: 1, observacoes);
    }
}
