using System.Linq.Expressions;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Notifications;
using EntregaSegura.Application.Services;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using FluentAssertions;
using Moq;

namespace EntregaSegura.Application.Tests;

public class TransportadoraServiceTests
{
    private readonly Mock<ITransportadoraRepository> _transportadoraRepository = new();
    private readonly Mock<IEntregaRepository> _entregaRepository = new();
    private readonly NotificadorErros _notificador = new();
    private readonly TransportadoraService _service;

    public TransportadoraServiceTests()
    {
        _service = new TransportadoraService(_transportadoraRepository.Object, _entregaRepository.Object, _notificador);
    }

    [Fact]
    public async Task Deve_Obter_Todas_As_Transportadoras()
    {
        _transportadoraRepository.Setup(r => r.BuscarTodosAsync()).ReturnsAsync([Criar("Transportadora A"), Criar("Transportadora B")]);

        var resultado = await _service.ObterTodasAsync();

        resultado.Select(t => t.Nome).Should().Equal("Transportadora A", "Transportadora B");
    }

    [Fact]
    public async Task Deve_Obter_Transportadora_Por_Id()
    {
        _transportadoraRepository.Setup(r => r.BuscarPorIdAsync(1, false)).ReturnsAsync(Criar("Transportadora A"));

        var resultado = await _service.ObterPorIdAsync(1);

        resultado.Nome.Should().Be("Transportadora A");
    }

    [Fact]
    public async Task Deve_Notificar_Quando_Transportadora_Nao_Existir()
    {
        (await _service.ObterPorIdAsync(1)).Should().BeNull();

        DeveTerNotificado(TipoErro.NaoEncontrado);
    }

    [Fact]
    public async Task Deve_Adicionar_Transportadora_Somente_Com_O_Nome()
    {
        var resultado = await _service.AdicionarAsync(new TransportadoraDTO { Nome = "Transportadora A", Cnpj = "", Telefone = "", Email = "" });

        resultado.Cnpj.Should().BeNull();
        _transportadoraRepository.Verify(r => r.Adicionar(It.IsAny<Transportadora>()), Times.Once);
        _transportadoraRepository.Verify(r => r.SalvarAlteracoesAsync(), Times.Once);
    }

    [Fact]
    public async Task Nao_Deve_Salvar_Quando_Nome_Ja_Existir()
    {
        _transportadoraRepository.Setup(r => r.ExisteAsync(It.IsAny<Expression<Func<Transportadora, bool>>>())).ReturnsAsync(true);

        (await _service.AdicionarAsync(new TransportadoraDTO { Nome = "Transportadora A" })).Should().BeNull();

        DeveTerNotificado(TipoErro.Conflito);
        NaoDeveTerSalvo();
    }

    [Fact]
    public async Task Nao_Deve_Salvar_Dados_Invalidos()
    {
        _transportadoraRepository.Setup(r => r.BuscarPorIdAsync(1, true)).ReturnsAsync(Criar("Transportadora A"));

        (await _service.AtualizarAsync(1, new TransportadoraDTO { Nome = "" })).Should().BeNull();

        DeveTerNotificado(TipoErro.Validacao);
        NaoDeveTerSalvo();
    }

    [Fact]
    public async Task Deve_Remover_Transportadora_Sem_Entregas()
    {
        var transportadora = Criar("Transportadora A");
        _transportadoraRepository.Setup(r => r.BuscarPorIdAsync(1, true)).ReturnsAsync(transportadora);

        (await _service.RemoverAsync(1)).Should().BeTrue();

        _transportadoraRepository.Verify(r => r.Remover(transportadora), Times.Once);
        _transportadoraRepository.Verify(r => r.SalvarAlteracoesAsync(), Times.Once);
    }

    [Fact]
    public async Task Nao_Deve_Remover_Transportadora_Com_Entregas()
    {
        _transportadoraRepository.Setup(r => r.BuscarPorIdAsync(1, true)).ReturnsAsync(Criar("Transportadora A"));
        _entregaRepository.Setup(r => r.ExisteAsync(It.IsAny<Expression<Func<Entrega, bool>>>())).ReturnsAsync(true);

        (await _service.RemoverAsync(1)).Should().BeFalse();

        DeveTerNotificado(TipoErro.Conflito);
        NaoDeveTerSalvo();
    }

    private static Transportadora Criar(string nome) => new(nome, "22.264.404/0001-25", "(11) 2345-6789", "empresa@empresa.com.br");

    private void DeveTerNotificado(TipoErro tipo) => _notificador.ObterNotificacoes().Should().Contain(n => n.Tipo == tipo);

    private void NaoDeveTerSalvo() => _transportadoraRepository.Verify(r => r.SalvarAlteracoesAsync(), Times.Never);
}
