using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using EntregaSegura.API.Tests.Infra;
using EntregaSegura.Application.DTOs;
using FluentAssertions;

namespace EntregaSegura.API.Tests;

public class FotoTests : TesteDeApi
{
    private static readonly byte[] Png = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0x0D, 1, 2, 3];

    [Fact]
    public async Task Nova_Foto_Deve_Substituir_A_Anterior()
    {
        var cliente = await Api.EntrarAsync(Morador);

        await LerAsync<object>(await EnviarAsync(cliente, Png));
        await LerAsync<object>(await EnviarAsync(cliente, Png));

        Directory.GetFiles(Api.PastaDasFotos).Should().ContainSingle();
        var foto = (await cliente.GetFromJsonAsync<UsuarioLogadoDTO>("api/usuario/me", Json)).Foto;
        var resposta = await Api.CriarCliente().GetAsync(foto);
        (await resposta.Content.ReadAsByteArrayAsync()).Should().Equal(Png);
        resposta.Content.Headers.ContentType.MediaType.Should().Be("image/png");
        resposta.Headers.GetValues("X-Content-Type-Options").Should().Equal("nosniff");
    }

    [Fact]
    public async Task Html_Disfarcado_De_Imagem_Deve_Ser_Recusado()
    {
        var cliente = await Api.EntrarAsync(Morador);

        await DeveFalharAsync(await EnviarAsync(cliente, "<html><script>alert(1)</script>"u8.ToArray()), HttpStatusCode.BadRequest);

        Directory.Exists(Api.PastaDasFotos).Should().BeFalse();
    }

    [Fact]
    public async Task Extensao_Deve_Vir_Do_Conteudo_E_Nao_Do_Nome()
    {
        var cliente = await Api.EntrarAsync(Morador);

        await LerAsync<object>(await EnviarAsync(cliente, Png, nome: "../../pagina.html"));

        Directory.GetFiles(Api.PastaDasFotos).Should().ContainSingle().Which.Should().EndWith(".png");
    }

    [Fact]
    public async Task Foto_Acima_De_2MB_Deve_Ser_Recusada()
    {
        var cliente = await Api.EntrarAsync(Morador);
        var grande = new byte[2 * 1024 * 1024 + 1];
        Png.CopyTo(grande, 0);

        (await DeveFalharAsync(await EnviarAsync(cliente, grande), HttpStatusCode.BadRequest)).Should().Contain("2 MB");
    }

    [Fact]
    public async Task Remover_Foto_Deve_Apagar_Arquivo_E_Limpar_Usuario()
    {
        var cliente = await Api.EntrarAsync(Morador);
        await LerAsync<object>(await EnviarAsync(cliente, Png));

        (await cliente.DeleteAsync("api/usuario/foto")).StatusCode.Should().Be(HttpStatusCode.NoContent);

        Directory.GetFiles(Api.PastaDasFotos).Should().BeEmpty();
        (await cliente.GetFromJsonAsync<UsuarioLogadoDTO>("api/usuario/me", Json)).Foto.Should().BeNull();
    }

    private static Task<HttpResponseMessage> EnviarAsync(HttpClient cliente, byte[] conteudo, string nome = "foto.png")
    {
        var arquivo = new ByteArrayContent(conteudo);
        arquivo.Headers.ContentType = new MediaTypeHeaderValue("image/png");

        return cliente.PostAsync("api/usuario/foto", new MultipartFormDataContent { { arquivo, "foto", nome } });
    }
}
