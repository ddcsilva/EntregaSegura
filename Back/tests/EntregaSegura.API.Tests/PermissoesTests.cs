using System.Net;
using System.Net.Http.Json;
using EntregaSegura.API.Tests.Infra;
using FluentAssertions;

namespace EntregaSegura.API.Tests;

/// <summary>
/// Confere a matriz de permissões. As requisições usam ids inexistentes e corpos vazios de propósito:
/// só interessa se o perfil passa da autorização, e assim nada é alterado.
/// </summary>
public class PermissoesTests : IClassFixture<PermissoesTests.ApiComLogins>
{
    private const string A = "admin";
    private const string S = "sindico@exemplo.com.br";
    private const string F = "porteiro@exemplo.com.br";
    private const string M = "morador@exemplo.com.br";

    private readonly ApiComLogins _api;

    public PermissoesTests(ApiComLogins api)
    {
        _api = api;
    }

    public static TheoryData<string, string, string[]> Matriz => new()
    {
        { "GET", "api/condominios", [A, S] },
        { "GET", "api/condominios/999", [A, S] },
        { "POST", "api/condominios", [A] },
        { "PUT", "api/condominios/999", [A, S] },
        { "DELETE", "api/condominios/999", [A] },

        { "GET", "api/unidades", [A, S] },
        { "GET", "api/unidades/999", [A, S] },
        { "GET", "api/unidades/por-condominio/999", [A, S] },
        { "POST", "api/unidades", [A, S] },
        { "POST", "api/unidades/adicionar-em-massa", [A, S] },
        { "PUT", "api/unidades/999", [A, S] },
        { "DELETE", "api/unidades/999", [A, S] },

        { "GET", "api/moradores", [A, S] },
        { "GET", "api/moradores/resumo", [A, S, F] },
        { "GET", "api/moradores/999", [A, S] },
        { "POST", "api/moradores", [A, S] },
        { "POST", "api/moradores/999/reenviar-acesso", [A, S] },
        { "PUT", "api/moradores/999", [A, S] },
        { "DELETE", "api/moradores/999", [A, S] },

        { "GET", "api/funcionarios", [A, S] },
        { "GET", "api/funcionarios/999", [A, S] },
        { "POST", "api/funcionarios", [A, S] },
        { "POST", "api/funcionarios/999/reenviar-acesso", [A, S] },
        { "PUT", "api/funcionarios/999", [A, S] },
        { "DELETE", "api/funcionarios/999", [A, S] },

        { "GET", "api/transportadoras", [A, S, F] },
        { "GET", "api/transportadoras/999", [A, S, F] },
        { "POST", "api/transportadoras", [A, S, F] },
        { "PUT", "api/transportadoras/999", [A, S, F] },
        { "DELETE", "api/transportadoras/999", [A, S, F] },

        { "GET", "api/entregas", [A, S, F, M] },
        { "GET", "api/entregas/999", [A, S, F, M] },
        // O administrador passa pela rota, mas o serviço recusa: ele não é funcionário de um condomínio
        { "POST", "api/entregas", [S, F] },
        { "PUT", "api/entregas/999", [A, S, F] },
        { "PUT", "api/entregas/confirmar-retirada/999", [A, S, F] },
        { "PUT", "api/entregas/notificar-entrega/999", [A, S, F] },
        { "DELETE", "api/entregas/999", [A, S, F] },

        { "GET", "api/usuario/me", [A, S, F, M] },
        { "PUT", "api/usuario/senha", [A, S, F, M] },
        { "POST", "api/usuario/foto", [A, S, F, M] },
        { "DELETE", "api/usuario/foto", [A, S, F, M] }
    };

    [Theory]
    [MemberData(nameof(Matriz))]
    public async Task Cada_Perfil_Deve_Acessar_Somente_O_Que_Lhe_Cabe(string metodo, string rota, string[] permitidos)
    {
        foreach (var (login, cliente) in _api.Clientes)
        {
            var resposta = await EnviarAsync(cliente, metodo, rota);
            var foiPermitido = resposta.StatusCode != HttpStatusCode.Forbidden;

            foiPermitido.Should().Be(permitidos.Contains(login), $"{login} recebeu {resposta.StatusCode} em {metodo} {rota}");
            ((int)resposta.StatusCode).Should().BeLessThan(500);
        }
    }

    [Theory]
    [MemberData(nameof(Matriz))]
    public async Task Sem_Login_Nada_Deve_Ser_Acessivel(string metodo, string rota, string[] permitidos)
    {
        permitidos.Should().NotBeEmpty();

        var resposta = await EnviarAsync(_api.CriarCliente(), metodo, rota);

        resposta.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    private static Task<HttpResponseMessage> EnviarAsync(HttpClient cliente, string metodo, string rota)
    {
        var requisicao = new HttpRequestMessage(new HttpMethod(metodo), rota);

        if (metodo == "POST" && rota.EndsWith("foto"))
            requisicao.Content = new MultipartFormDataContent { { new StringContent("x"), "outro" } };
        else if (metodo is "POST" or "PUT")
            requisicao.Content = JsonContent.Create(new { id = 999 });

        return cliente.SendAsync(requisicao);
    }

    /// <summary>Entra uma única vez com cada perfil, porque o cálculo do hash da senha é lento de propósito.</summary>
    public sealed class ApiComLogins : ApiFactory, IAsyncLifetime
    {
        public Dictionary<string, HttpClient> Clientes { get; } = [];

        async Task IAsyncLifetime.InitializeAsync()
        {
            await InitializeAsync();

            foreach (var login in new[] { A, S, F, M })
                Clientes[login] = await EntrarAsync(login);
        }
    }
}
