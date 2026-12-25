using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using FluentAssertions;

namespace EntregaSegura.API.Tests.Infra;

/// <summary>Cada teste recebe uma API e um banco próprios, então pode alterar os dados à vontade.</summary>
public abstract class TesteDeApi : IAsyncLifetime
{
    // Usuários criados pelos dados de demonstração
    protected const string Administrador = "admin";
    protected const string Sindico = "sindico@exemplo.com.br";
    protected const string SindicoDeOutroCondominio = "sindico2@exemplo.com.br";
    protected const string Porteiro = "porteiro@exemplo.com.br";
    protected const string Morador = "morador@exemplo.com.br";
    protected const string MoradorDeOutroCondominio = "morador2@exemplo.com.br";

    protected static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    protected ApiFactory Api { get; private set; } = new();

    public Task InitializeAsync() => Api.InitializeAsync();

    public Task DisposeAsync() => ((IAsyncLifetime)Api).DisposeAsync();

    protected static async Task<T> LerAsync<T>(HttpResponseMessage resposta, HttpStatusCode statusEsperado = HttpStatusCode.OK)
    {
        resposta.StatusCode.Should().Be(statusEsperado, await resposta.Content.ReadAsStringAsync());
        return await resposta.Content.ReadFromJsonAsync<T>(Json);
    }

    protected static async Task<string> DeveFalharAsync(HttpResponseMessage resposta, HttpStatusCode statusEsperado)
    {
        var corpo = await resposta.Content.ReadAsStringAsync();
        resposta.StatusCode.Should().Be(statusEsperado, corpo);

        using var json = JsonDocument.Parse(corpo);
        json.RootElement.GetProperty("success").GetBoolean().Should().BeFalse();

        return string.Join(" | ", json.RootElement.GetProperty("errors").EnumerateArray().Select(e => e.GetString()));
    }
}
