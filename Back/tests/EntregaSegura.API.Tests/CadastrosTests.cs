using System.Net;
using System.Net.Http.Json;
using EntregaSegura.API.Tests.Infra;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Domain.Enums;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.API.Tests;

public class CadastrosTests : TesteDeApi
{
    private const string EmailNovo = "novo@exemplo.com.br";

    [Fact]
    public async Task Novo_Morador_Deve_Trocar_A_Senha_Provisoria_Antes_De_Usar_O_Sistema()
    {
        var criado = await CadastrarMoradorAsync();
        criado.AcessoEnviado.Should().BeTrue();

        var provisoria = Api.Email.ObterSenhaEnviadaPara(EmailNovo);
        var cliente = await Api.EntrarAsync(EmailNovo, provisoria);

        var bloqueio = await cliente.GetAsync("api/entregas");
        (await bloqueio.Content.ReadAsStringAsync()).Should().Contain("SENHA_PROVISORIA");
        await DeveFalharAsync(bloqueio, HttpStatusCode.Forbidden);

        var token = await LerAsync<TokenDTO>(await cliente.PutAsJsonAsync("api/usuario/senha", new { senhaAtual = provisoria, novaSenha = "Definitiva@1" }));

        (await Api.CriarCliente(token.Token).GetAsync("api/entregas")).StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Falha_No_Email_Nao_Deve_Perder_O_Cadastro()
    {
        Api.Email.Falhar = true;
        var criado = await CadastrarMoradorAsync();
        criado.AcessoEnviado.Should().BeFalse();

        Api.Email.Falhar = false;
        var sindico = await Api.EntrarAsync(Sindico);
        (await sindico.PostAsync($"api/moradores/{criado.Id}/reenviar-acesso", null)).StatusCode.Should().Be(HttpStatusCode.NoContent);

        await Api.EntrarAsync(EmailNovo, Api.Email.ObterSenhaEnviadaPara(EmailNovo));
    }

    [Fact]
    public async Task Falha_Ao_Reenviar_O_Acesso_Deve_Manter_A_Senha_Atual()
    {
        var sindico = await Api.EntrarAsync(Sindico);
        var morador = (await sindico.GetFromJsonAsync<List<MoradorDTO>>("api/moradores", Json)).Single();
        Api.Email.Falhar = true;

        await DeveFalharAsync(await sindico.PostAsync($"api/moradores/{morador.Id}/reenviar-acesso", null), HttpStatusCode.BadGateway);

        await Api.EntrarAsync(Morador);
    }

    [Theory]
    [InlineData("11111111111", "11988887777", EmailNovo, HttpStatusCode.BadRequest)]
    [InlineData("39053344705", "123", EmailNovo, HttpStatusCode.BadRequest)]
    [InlineData("05245246023", "11988887777", EmailNovo, HttpStatusCode.Conflict)]
    [InlineData("39053344705", "11932567890", EmailNovo, HttpStatusCode.Conflict)]
    [InlineData("39053344705", "11988887777", Morador, HttpStatusCode.Conflict)]
    public async Task Pessoa_Invalida_Ou_Duplicada_Deve_Ser_Recusada(string cpf, string telefone, string email, HttpStatusCode status)
    {
        var condominio = await Api.ConsultarAsync(c => c.Condominios.FirstAsync());
        var unidade = await Api.ConsultarAsync(c => c.Unidades.FirstAsync());
        var cliente = await Api.EntrarAsync(Administrador);
        var pessoa = new { nome = "Novo", cpf, telefone, email };

        await DeveFalharAsync(await cliente.PostAsJsonAsync("api/moradores", new { ramal = 1, unidadeId = unidade.Id, pessoa }), status);
        await DeveFalharAsync(await cliente.PostAsJsonAsync("api/funcionarios",
            new { cargo = "Porteiro", dataAdmissao = "2024-01-10", condominioId = condominio.Id, pessoa }), status);
    }

    [Fact]
    public async Task Homonimos_Devem_Ser_Aceitos()
    {
        (await CadastrarMoradorAsync(nome: "Ana Souza")).Pessoa.Nome.Should().Be("Ana Souza");
    }

    [Fact]
    public async Task Id_De_Pessoa_Enviado_Pelo_Cliente_Deve_Ser_Ignorado()
    {
        var administrador = await Api.ConsultarAsync(c => c.Usuarios.Include(u => u.Pessoa).SingleAsync(u => u.Login == Administrador));
        var sindico = await Api.EntrarAsync(Sindico);
        var morador = (await sindico.GetFromJsonAsync<List<MoradorDTO>>("api/moradores", Json)).Single();

        var corpo = new
        {
            id = morador.Id,
            ramal = 77,
            unidadeId = morador.UnidadeId,
            pessoaId = administrador.PessoaId,
            pessoa = new { id = administrador.PessoaId, nome = "Invasor", cpf = morador.Pessoa.Cpf, telefone = morador.Pessoa.Telefone, email = morador.Pessoa.Email }
        };
        await LerAsync<MoradorDTO>(await sindico.PutAsJsonAsync($"api/moradores/{morador.Id}", corpo));

        var depois = await Api.ConsultarAsync(c => c.Pessoas.SingleAsync(p => p.Id == administrador.PessoaId));
        depois.Nome.Should().Be("Administrador");
        depois.Email.Should().Be(administrador.Pessoa.Email);
    }

    [Fact]
    public async Task Trocar_Email_E_Cargo_Deve_Atualizar_Login_E_Perfil()
    {
        var administrador = await Api.EntrarAsync(Administrador);
        var funcionario = (await administrador.GetFromJsonAsync<List<FuncionarioDTO>>("api/funcionarios", Json)).Single(f => f.Pessoa.Email == Porteiro);

        funcionario.Cargo = CargoFuncionario.Sindico;
        funcionario.Pessoa.Email = "promovido@exemplo.com.br";
        await LerAsync<FuncionarioDTO>(await administrador.PutAsJsonAsync($"api/funcionarios/{funcionario.Id}", funcionario, Json));

        var promovido = await Api.EntrarAsync("promovido@exemplo.com.br");
        (await promovido.GetFromJsonAsync<UsuarioLogadoDTO>("api/usuario/me", Json)).Perfil.Should().Be(PerfilUsuario.Sindico);
        (await promovido.GetAsync("api/moradores")).StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Salvar_Repetidas_Vezes_Nao_Deve_Deslocar_As_Datas()
    {
        var administrador = await Api.EntrarAsync(Administrador);
        var original = (await administrador.GetFromJsonAsync<List<FuncionarioDTO>>("api/funcionarios", Json)).First();
        var atual = original;

        for (var i = 0; i < 3; i++)
            atual = await LerAsync<FuncionarioDTO>(await administrador.PutAsJsonAsync($"api/funcionarios/{atual.Id}", atual, Json));

        atual.DataAdmissao.Should().Be(original.DataAdmissao);
    }

    [Fact]
    public async Task Remover_Morador_Deve_Apagar_Pessoa_E_Usuario()
    {
        var criado = await CadastrarMoradorAsync();
        var sindico = await Api.EntrarAsync(Sindico);

        (await sindico.DeleteAsync($"api/moradores/{criado.Id}")).StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await Api.ConsultarAsync(c => c.Pessoas.AnyAsync(p => p.Email == EmailNovo))).Should().BeFalse();
        (await Api.ConsultarAsync(c => c.Usuarios.AnyAsync(u => u.Login == EmailNovo))).Should().BeFalse();
    }

    [Fact]
    public async Task Registros_Em_Uso_Nao_Devem_Ser_Removidos()
    {
        var cliente = await Api.EntrarAsync(Administrador);
        var entrega = await Api.ConsultarAsync(c => c.Entregas.Include(e => e.Morador).ThenInclude(m => m.Unidade).FirstAsync());

        await DeveFalharAsync(await cliente.DeleteAsync($"api/condominios/{entrega.Morador.Unidade.CondominioId}"), HttpStatusCode.Conflict);
        await DeveFalharAsync(await cliente.DeleteAsync($"api/unidades/{entrega.Morador.UnidadeId}"), HttpStatusCode.Conflict);
        await DeveFalharAsync(await cliente.DeleteAsync($"api/moradores/{entrega.MoradorId}"), HttpStatusCode.Conflict);
        await DeveFalharAsync(await cliente.DeleteAsync($"api/funcionarios/{entrega.FuncionarioId}"), HttpStatusCode.Conflict);
        await DeveFalharAsync(await cliente.DeleteAsync($"api/transportadoras/{entrega.TransportadoraId}"), HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task Unidades_Devem_Respeitar_As_Dimensoes_Do_Condominio()
    {
        var cliente = await Api.EntrarAsync(Administrador);
        var condominio = await LerAsync<CondominioDTO>(await cliente.PostAsJsonAsync("api/condominios", NovoCondominio(blocos: 2, andares: 2, unidades: 2)), HttpStatusCode.Created);
        object Unidade(int bloco, int andar, int numero) => new { bloco, andar, numero, condominioId = condominio.Id };

        await LerAsync<UnidadeDTO>(await cliente.PostAsJsonAsync("api/unidades", Unidade(1, 1, 1)), HttpStatusCode.Created);
        await DeveFalharAsync(await cliente.PostAsJsonAsync("api/unidades", Unidade(1, 1, 1)), HttpStatusCode.Conflict);
        await DeveFalharAsync(await cliente.PostAsJsonAsync("api/unidades", Unidade(3, 1, 1)), HttpStatusCode.BadRequest);

        await LerAsync<UnidadeDTO>(await cliente.PostAsJsonAsync("api/unidades", Unidade(2, 2, 2)), HttpStatusCode.Created);
        var menor = NovoCondominio(blocos: 1, andares: 2, unidades: 2, condominio.Id);
        await DeveFalharAsync(await cliente.PutAsJsonAsync($"api/condominios/{condominio.Id}", menor), HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task Criacao_Em_Massa_Deve_Respeitar_Os_Limites_E_Acontecer_Uma_Vez()
    {
        var cliente = await Api.EntrarAsync(Administrador);
        var condominio = await LerAsync<CondominioDTO>(await cliente.PostAsJsonAsync("api/condominios", NovoCondominio(blocos: 2, andares: 3, unidades: 4)), HttpStatusCode.Created);
        object Massa(int blocos, int condominioId) => new { condominioId, quantidadeBlocos = blocos, quantidadeAndaresPorBloco = 3, quantidadeUnidadesPorAndar = 4 };
        const string rota = "api/unidades/adicionar-em-massa";

        await DeveFalharAsync(await cliente.PostAsJsonAsync(rota, Massa(blocos: 2, condominioId: 999)), HttpStatusCode.BadRequest);
        await DeveFalharAsync(await cliente.PostAsJsonAsync(rota, Massa(blocos: 1_000_000, condominio.Id)), HttpStatusCode.BadRequest);
        (await cliente.PostAsJsonAsync(rota, Massa(blocos: 2, condominio.Id))).StatusCode.Should().Be(HttpStatusCode.NoContent);
        await DeveFalharAsync(await cliente.PostAsJsonAsync(rota, Massa(blocos: 2, condominio.Id)), HttpStatusCode.Conflict);

        (await cliente.GetFromJsonAsync<List<UnidadeDTO>>($"api/unidades/por-condominio/{condominio.Id}", Json)).Should().HaveCount(24);
    }

    [Fact]
    public async Task Json_Invalido_Deve_Responder_No_Formato_Padrao_Sem_Expor_Tipos()
    {
        var cliente = await Api.EntrarAsync(Administrador);

        var mensagem = await DeveFalharAsync(
            await cliente.PostAsJsonAsync("api/funcionarios", new { dataAdmissao = "31/12/2024" }), HttpStatusCode.BadRequest);

        mensagem.Should().Contain("dataAdmissao").And.NotContain("System.").And.NotContain("JSON");
    }

    private async Task<MoradorDTO> CadastrarMoradorAsync(string nome = "Novo Morador")
    {
        var unidade = await Api.ConsultarAsync(c => c.Unidades.FirstAsync(u => u.Condominio.Nome == "Condomínio Boa Vista"));
        var sindico = await Api.EntrarAsync(Sindico);

        var resposta = await sindico.PostAsJsonAsync("api/moradores", new
        {
            ramal = 321,
            unidadeId = unidade.Id,
            pessoa = new { nome, cpf = "390.533.447-05", telefone = "(11) 98888-7777", email = EmailNovo }
        });

        return await LerAsync<MoradorDTO>(resposta, HttpStatusCode.Created);
    }

    private static object NovoCondominio(int blocos, int andares, int unidades, int id = 0) => new
    {
        id,
        nome = "Condomínio Novo",
        cnpj = "12.ABC.345/01DE-35",
        telefone = "(11) 3256-0000",
        email = "contato@novo.exemplo.com.br",
        cep = "01311-000",
        logradouro = "Avenida Paulista",
        numero = 1500,
        bairro = "Bela Vista",
        cidade = "São Paulo",
        estado = "SP",
        quantidadeBlocos = blocos,
        quantidadeAndares = andares,
        quantidadeUnidades = unidades
    };
}
