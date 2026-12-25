using System.Net;
using System.Net.Http.Json;
using EntregaSegura.API.Extensions;
using EntregaSegura.API.Services;
using EntregaSegura.API.Tests.Infra;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Helpers;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Infra.IoC;
using FluentAssertions;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Hosting.Internal;

namespace EntregaSegura.API.Tests;

public class ModoDeTesteTests
{
    private const string EmailDesligado = "ModoDeTeste:EmailDesligado";
    private const string SenhaProvisoria = "ModoDeTeste:SenhaProvisoria";
    private const string SenhaFixa = "Provisoria@123";

    [Theory]
    [InlineData("Production", EmailDesligado, "true")]
    [InlineData("Production", SenhaProvisoria, SenhaFixa)]
    [InlineData("Staging", EmailDesligado, "true")]
    [InlineData("Staging", SenhaProvisoria, SenhaFixa)]
    public async Task Fora_De_Development_A_Api_Deve_Recusar_Iniciar(string ambiente, string chave, string valor)
    {
        await using var api = new ApiFactory { Ambiente = ambiente, Configuracoes = { [chave] = valor } };

        api.Invoking(a => a.CriarCliente()).Should().Throw<InvalidOperationException>()
            .WithMessage($"*ModoDeTeste só pode ser usada em Development*{ambiente}*");
    }

    [Fact]
    public async Task Em_Producao_A_Api_Deve_Iniciar_Com_O_Modo_De_Teste_Desligado()
    {
        await using var api = new ApiFactory
        {
            Ambiente = "Production",
            Configuracoes = { [EmailDesligado] = "false", [SenhaProvisoria] = "" }
        };

        var resposta = await api.CriarCliente().GetAsync("api/entregas");

        resposta.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        api.Services.GetRequiredService<IGeradorDeSenha>().Should().BeOfType<GeradorDeSenha>();
    }

    [Fact]
    public async Task Senha_Fixa_Deve_Valer_Para_Todos_E_Continuar_Exigindo_A_Troca()
    {
        await using var api = new ApiFactory { Ambiente = "Development", Configuracoes = { [SenhaProvisoria] = SenhaFixa } };
        await api.InitializeAsync();
        var sindico = await api.EntrarAsync("sindico@exemplo.com.br");
        var morador = (await sindico.GetFromJsonAsync<List<MoradorDTO>>("api/moradores")).Single();

        for (var envio = 0; envio < 2; envio++)
        {
            (await sindico.PostAsync($"api/moradores/{morador.Id}/reenviar-acesso", null)).StatusCode.Should().Be(HttpStatusCode.NoContent);
            api.Email.ObterSenhaEnviadaPara(morador.Pessoa.Email).Should().Be(SenhaFixa);
        }

        var cliente = await api.EntrarAsync(morador.Pessoa.Email, SenhaFixa);
        var bloqueio = await cliente.GetAsync("api/entregas");

        bloqueio.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await bloqueio.Content.ReadAsStringAsync()).Should().Contain("SENHA_PROVISORIA");
    }

    [Fact]
    public async Task Senha_Fixa_Fraca_Deve_Ser_Recusada()
    {
        await using var api = new ApiFactory { Ambiente = "Development", Configuracoes = { [SenhaProvisoria] = "123456" } };

        api.Invoking(a => a.CriarCliente()).Should().Throw<InvalidOperationException>().WithMessage("*SenhaProvisoria é inválida*");
    }

    [Theory]
    [InlineData("true", typeof(EmailDesligadoService))]
    [InlineData("false", typeof(EmailNoLogService))]
    public async Task Email_Desligado_Deve_Trocar_O_Servico_E_Responder_Com_Sucesso(string desligado, Type servicoEsperado)
    {
        var configuracao = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string> { [EmailDesligado] = desligado })
            .Build();
        var ambiente = new HostingEnvironment { EnvironmentName = Environments.Development };

        await using var provedor = new ServiceCollection()
            .AddLogging()
            .AddAplicacao(connectionString: null)
            .AddEmail(configuracao, ambiente)
            .AddModoDeTeste(configuracao, ambiente)
            .BuildServiceProvider();
        var servico = provedor.GetRequiredService<IEmailService>();

        servico.Should().BeOfType(servicoEsperado);
        (await servico.EnviarEmailAsync("destino@exemplo.com.br", "Assunto", "Mensagem")).Should().BeTrue();
        provedor.GetRequiredService<IGeradorDeSenha>().Should().BeOfType<GeradorDeSenha>();
    }
}
