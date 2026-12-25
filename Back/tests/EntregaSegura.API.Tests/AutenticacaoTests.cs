using System.Net;
using System.Net.Http.Json;
using System.Security.Claims;
using System.Text;
using EntregaSegura.API.Tests.Infra;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Domain.Common;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace EntregaSegura.API.Tests;

public class AutenticacaoTests : TesteDeApi
{
    private const string NovaSenha = "OutraSenha@99";

    [Theory]
    [InlineData(Morador, "errada")]
    [InlineData("naoexiste@exemplo.com.br", ApiFactory.Senha)]
    public async Task Login_Invalido_Deve_Ter_A_Mesma_Mensagem(string login, string senha)
    {
        var resposta = await Api.CriarCliente().PostAsJsonAsync("api/usuario/autenticacao", new { login, senha });

        (await DeveFalharAsync(resposta, HttpStatusCode.Unauthorized)).Should().Be("Usuário ou senha inválidos.");
    }

    [Fact]
    public async Task Login_Nao_Deve_Diferenciar_Maiusculas()
    {
        var cliente = await Api.EntrarAsync(" Morador@Exemplo.com.BR ");

        var usuario = await cliente.GetFromJsonAsync<UsuarioLogadoDTO>("api/usuario/me", Json);

        usuario.Nome.Should().Be("Ana Souza");
    }

    [Fact]
    public async Task Login_Sem_Dados_Deve_Responder_No_Formato_Padrao()
    {
        var resposta = await Api.CriarCliente().PostAsJsonAsync("api/usuario/autenticacao", new { });

        (await DeveFalharAsync(resposta, HttpStatusCode.BadRequest)).Should().Contain("Informe o login.").And.Contain("Informe a senha.");
    }

    [Fact]
    public async Task Token_Assinado_Com_Outra_Chave_Deve_Ser_Recusado()
    {
        var usuario = await Api.ConsultarAsync(c => c.Usuarios.SingleAsync(u => u.Login == Administrador));
        var token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = "testes",
            Audience = "testes",
            Expires = DateTime.UtcNow.AddHours(1),
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(Encoding.UTF8.GetBytes("uma-chave-que-nao-pertence-a-esta-api")), SecurityAlgorithms.HmacSha256),
            Subject = new ClaimsIdentity([new Claim("sub", usuario.Id.ToString()), new Claim("Selo", usuario.SeloDeSeguranca), new Claim("Perfil", "Administrador")])
        });

        await DeveFalharAsync(await Api.CriarCliente(token).GetAsync("api/usuario/me"), HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Trocar_A_Senha_Deve_Encerrar_As_Outras_Sessoes()
    {
        var outraSessao = await Api.EntrarAsync(Morador);
        var cliente = await Api.EntrarAsync(Morador);

        var resposta = await cliente.PutAsJsonAsync("api/usuario/senha", new { senhaAtual = ApiFactory.Senha, novaSenha = NovaSenha });
        var token = await LerAsync<TokenDTO>(resposta);

        await DeveFalharAsync(await outraSessao.GetAsync("api/usuario/me"), HttpStatusCode.Unauthorized);
        (await Api.CriarCliente(token.Token).GetAsync("api/usuario/me")).StatusCode.Should().Be(HttpStatusCode.OK);
        await Api.EntrarAsync(Morador, NovaSenha);
    }

    [Theory]
    [InlineData("errada", NovaSenha)]
    [InlineData(ApiFactory.Senha, "fraca")]
    [InlineData(ApiFactory.Senha, ApiFactory.Senha)]
    public async Task Troca_De_Senha_Invalida_Deve_Ser_Recusada(string senhaAtual, string novaSenha)
    {
        var cliente = await Api.EntrarAsync(Morador);

        await DeveFalharAsync(await cliente.PutAsJsonAsync("api/usuario/senha", new { senhaAtual, novaSenha }), HttpStatusCode.BadRequest);

        await Api.EntrarAsync(Morador);
    }

    [Fact]
    public async Task Funcionario_Demitido_Deve_Perder_O_Acesso_Na_Hora()
    {
        var porteiro = await Api.EntrarAsync(Porteiro);
        var administrador = await Api.EntrarAsync(Administrador);
        var funcionarios = await administrador.GetFromJsonAsync<List<FuncionarioDTO>>("api/funcionarios", Json);
        var funcionario = funcionarios.Single(f => f.Pessoa.Email == Porteiro);

        funcionario.DataDemissao = TimeProvider.System.ObterDataDeHoje();
        await LerAsync<FuncionarioDTO>(await administrador.PutAsJsonAsync($"api/funcionarios/{funcionario.Id}", funcionario, Json));

        await DeveFalharAsync(await porteiro.GetAsync("api/entregas"), HttpStatusCode.Unauthorized);
        var login = await Api.CriarCliente().PostAsJsonAsync("api/usuario/autenticacao", new { login = Porteiro, senha = ApiFactory.Senha });
        (await DeveFalharAsync(login, HttpStatusCode.Unauthorized)).Should().Contain("encerrado");
    }

    [Fact]
    public async Task Muitas_Tentativas_De_Login_Devem_Ser_Bloqueadas()
    {
        await using var api = new ApiFactory { TentativasPorMinuto = 3 };
        await api.InitializeAsync();
        var cliente = api.CriarCliente();

        for (var i = 0; i < 3; i++)
            await DeveFalharAsync(await cliente.PostAsJsonAsync("api/usuario/autenticacao", new { login = Morador, senha = "errada" }), HttpStatusCode.Unauthorized);

        var resposta = await cliente.PostAsJsonAsync("api/usuario/autenticacao", new { login = Morador, senha = ApiFactory.Senha });

        await DeveFalharAsync(resposta, HttpStatusCode.TooManyRequests);
        resposta.Headers.RetryAfter.Should().NotBeNull();
    }

    [Theory]
    [InlineData("http://localhost:4200", true)]
    [InlineData("https://malicioso.exemplo.com.br", false)]
    public async Task Cors_Deve_Liberar_Somente_As_Origens_Configuradas(string origem, bool liberada)
    {
        var requisicao = new HttpRequestMessage(HttpMethod.Options, "api/entregas");
        requisicao.Headers.Add("Origin", origem);
        requisicao.Headers.Add("Access-Control-Request-Method", "GET");
        requisicao.Headers.Add("Access-Control-Request-Headers", "authorization");

        var resposta = await Api.CriarCliente().SendAsync(requisicao);

        resposta.Headers.Contains("Access-Control-Allow-Origin").Should().Be(liberada);
    }

    [Fact]
    public async Task Usuario_Logado_Deve_Trazer_Contexto_Do_Condominio_E_Unidade()
    {
        var morador = await Api.EntrarAsync(Morador);
        var dados = await morador.GetFromJsonAsync<UsuarioLogadoDTO>("api/usuario/me", Json);

        dados.NomeCondominio.Should().Be("Condomínio Boa Vista");
        dados.DescricaoUnidade.Should().Contain("Unidade 1");
        dados.Ramal.Should().Be(123);
    }

    [Fact]
    public async Task Esqueci_Senha_Deve_Redefinir_Usuario_Comum_E_Responder_Neutro_Para_Outros()
    {
        var cliente = Api.CriarCliente();

        (await cliente.PostAsJsonAsync("api/usuario/esqueci-senha", new { email = "inexistente@exemplo.com.br" })).StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await cliente.PostAsJsonAsync("api/usuario/esqueci-senha", new { email = "admin@exemplo.com.br" })).StatusCode.Should().Be(HttpStatusCode.NoContent);
        Api.Email.Enviados.Should().BeEmpty();

        (await cliente.PostAsJsonAsync("api/usuario/esqueci-senha", new { email = Morador })).StatusCode.Should().Be(HttpStatusCode.NoContent);
        Api.Email.Enviados.Should().ContainSingle(e => e.Para == Morador && e.Mensagem.Contains("Nova senha provisória"));

        // A senha anterior deixa de valer
        await DeveFalharAsync(await cliente.PostAsJsonAsync("api/usuario/autenticacao", new { login = Morador, senha = ApiFactory.Senha }), HttpStatusCode.Unauthorized);
    }
}
