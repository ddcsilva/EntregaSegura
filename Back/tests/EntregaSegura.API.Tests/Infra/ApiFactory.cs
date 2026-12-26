using System.Data.Common;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using EntregaSegura.API.Services;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Common;
using EntregaSegura.Infra.Data.Contexts;
using EntregaSegura.Infra.Data.Inicializacao;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace EntregaSegura.API.Tests.Infra;

/// <summary>
/// Sobe a API completa com SQLite em memória, os dados de demonstração e um serviço de e-mail falso.
/// </summary>
public class ApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    public const string Senha = "Demo@1234";

    private readonly DirectoryInfo _pastaTemporaria = Directory.CreateTempSubdirectory("entregasegura-testes-");

    /// <summary>Alto por padrão, para que os testes não esbarrem no limite de tentativas de login.</summary>
    public int TentativasPorMinuto { get; init; } = 1000;

    public string Ambiente { get; init; } = "Testing";

    public Dictionary<string, string> Configuracoes { get; init; } = [];

    public EmailFalso Email { get; } = new();

    public string PastaDasFotos => Path.Combine(_pastaTemporaria.FullName, "Resources", "Imagens");

    public async Task InitializeAsync()
    {
        await using var escopo = Services.CreateAsyncScope();

        await escopo.ServiceProvider.GetRequiredService<EntregaSeguraContext>().Database.EnsureCreatedAsync();
        await escopo.ServiceProvider.GetRequiredService<InicializadorDeBanco>()
            .PopularDadosDeDemonstracaoAsync(Senha, TimeProvider.System.ObterDataDeHoje());
    }

    async Task IAsyncLifetime.DisposeAsync()
    {
        await DisposeAsync();
        _pastaTemporaria.Delete(recursive: true);
    }

    public HttpClient CriarCliente(string token = null)
    {
        var cliente = CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost") });

        if (token is not null)
            cliente.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        return cliente;
    }

    public async Task<HttpClient> EntrarAsync(string login, string senha = Senha)
    {
        var resposta = await CriarCliente().PostAsJsonAsync("api/usuario/autenticacao", new { login, senha });
        resposta.EnsureSuccessStatusCode();

        return CriarCliente((await resposta.Content.ReadFromJsonAsync<TokenDTO>()).Token);
    }

    /// <summary>Consulta o banco diretamente, sem passar pela API.</summary>
    public async Task<T> ConsultarAsync<T>(Func<EntregaSeguraContext, Task<T>> consulta)
    {
        await using var escopo = Services.CreateAsyncScope();
        return await consulta(escopo.ServiceProvider.GetRequiredService<EntregaSeguraContext>());
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment(Ambiente);
        builder.UseContentRoot(_pastaTemporaria.FullName);

        builder.UseSetting("Jwt:Chave", "chave-usada-somente-nos-testes-automatizados");
        builder.UseSetting("Jwt:Emissor", "testes");
        builder.UseSetting("Jwt:Audiencia", "testes");
        builder.UseSetting("Email:Servidor", "smtp.exemplo.com.br");
        builder.UseSetting("Email:Usuario", "usuario");
        builder.UseSetting("Email:Senha", "senha");
        builder.UseSetting("Email:Remetente", "remetente@exemplo.com.br");
        builder.UseSetting("Cors:Origens:0", "http://localhost:4200");
        builder.UseSetting("LimiteDeAutenticacao:TentativasPorMinuto", TentativasPorMinuto.ToString());

        foreach (var (chave, valor) in Configuracoes)
            builder.UseSetting(chave, valor);

        builder.ConfigureTestServices(services =>
        {
            // A rotina é acionada explicitamente nos testes, após a criação do SQLite em memória.
            services.Remove(services.Single(d => d.ImplementationType == typeof(AgendadorDeLembretes)));
            services.RemoveAll<IDbContextOptionsConfiguration<EntregaSeguraContext>>();
            services.AddSingleton<DbConnection>(_ =>
            {
                // O banco em memória existe enquanto a conexão estiver aberta
                var conexao = new SqliteConnection("DataSource=:memory:");
                conexao.Open();
                return conexao;
            });
            services.AddDbContext<EntregaSeguraContext>((provedor, options) =>
                options.UseSqlite(provedor.GetRequiredService<DbConnection>()));

            services.RemoveAll<IEmailService>();
            services.AddSingleton<IEmailService>(Email);
        });
    }
}
