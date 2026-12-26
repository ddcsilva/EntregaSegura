using System.Net;
using System.Net.Http.Json;
using EntregaSegura.API.Tests.Infra;
using EntregaSegura.Application.DTOs;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.API.Tests;

/// <summary>Ninguém deve ver nem alterar dados de outro condomínio, ou de outra unidade.</summary>
public class IsolamentoTests : TesteDeApi
{
    [Fact]
    public async Task Volumes_Contam_So_As_Entregas_Visiveis_Para_A_Equipe()
    {
        const string rota = "api/entregas/volumes-por-transportadora";
        foreach (var login in new[] { Administrador, Sindico, SindicoDeOutroCondominio })
        {
            var cliente = await Api.EntrarAsync(login);
            var entregas = await cliente.GetFromJsonAsync<List<EntregaDTO>>("api/entregas", Json);
            var volumes = await cliente.GetFromJsonAsync<Dictionary<int, int>>(rota, Json);
            volumes.Should().BeEquivalentTo(entregas.GroupBy(e => e.TransportadoraId).ToDictionary(g => g.Key, g => g.Count()));
        }
        var morador = await Api.EntrarAsync(Morador);
        (await morador.GetAsync(rota)).StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    [Fact]
    public async Task Sindico_Deve_Ver_Somente_O_Proprio_Condominio()
    {
        var cliente = await Api.EntrarAsync(Sindico);

        var condominios = await cliente.GetFromJsonAsync<List<CondominioDTO>>("api/condominios", Json);
        var unidades = await cliente.GetFromJsonAsync<List<UnidadeDTO>>("api/unidades", Json);
        var moradores = await cliente.GetFromJsonAsync<List<MoradorDTO>>("api/moradores", Json);
        var entregas = await cliente.GetFromJsonAsync<List<EntregaDTO>>("api/entregas", Json);

        var condominioId = condominios.Should().ContainSingle().Which.Id;
        condominios.Single().UnidadesCadastradas.Should().Be(56);
        unidades.Should().HaveCount(56).And.OnlyContain(u => u.CondominioId == condominioId);
        moradores.Should().ContainSingle().Which.CondominioId.Should().Be(condominioId);
        entregas.Should().HaveCount(3).And.OnlyContain(e => e.NomeMorador == "Ana Souza");
    }

    [Fact]
    public async Task Administrador_Deve_Ver_Todos_Os_Condominios()
    {
        var cliente = await Api.EntrarAsync(Administrador);

        (await cliente.GetFromJsonAsync<List<CondominioDTO>>("api/condominios", Json)).Should().HaveCount(2);
        (await cliente.GetFromJsonAsync<List<EntregaDTO>>("api/entregas", Json)).Should().HaveCount(4);
    }

    [Fact]
    public async Task Morador_Deve_Ver_Somente_As_Entregas_Da_Propria_Unidade()
    {
        var alheia = await Api.ConsultarAsync(c => c.Entregas.SingleAsync(e => e.Descricao == "Pacote"));
        var cliente = await Api.EntrarAsync(Morador);

        var entregas = await cliente.GetFromJsonAsync<List<EntregaDTO>>("api/entregas", Json);

        entregas.Should().HaveCount(3).And.NotContain(e => e.Id == alheia.Id);
        await DeveFalharAsync(await cliente.GetAsync($"api/entregas/{alheia.Id}"), HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Sindico_Nao_Deve_Alcancar_Registros_De_Outro_Condominio()
    {
        var condominio = await Api.ConsultarAsync(c => c.Condominios.SingleAsync(x => x.Nome == "Condomínio Boa Vista"));
        var unidade = await Api.ConsultarAsync(c => c.Unidades.FirstAsync(u => u.CondominioId == condominio.Id));
        var morador = await Api.ConsultarAsync(c => c.Moradores.SingleAsync(m => m.UnidadeId == unidade.Id));
        var entrega = await Api.ConsultarAsync(c => c.Entregas.FirstAsync(e => e.MoradorId == morador.Id));
        var cliente = await Api.EntrarAsync(SindicoDeOutroCondominio);

        string[] consultas = [$"api/condominios/{condominio.Id}", $"api/unidades/{unidade.Id}", $"api/moradores/{morador.Id}", $"api/entregas/{entrega.Id}"];

        foreach (var rota in consultas)
            await DeveFalharAsync(await cliente.GetAsync(rota), HttpStatusCode.NotFound);

        await DeveFalharAsync(await cliente.DeleteAsync($"api/moradores/{morador.Id}"), HttpStatusCode.NotFound);
        await DeveFalharAsync(await cliente.PostAsync($"api/moradores/{morador.Id}/reenviar-acesso", null), HttpStatusCode.NotFound);
        await DeveFalharAsync(await cliente.PutAsync($"api/entregas/confirmar-retirada/{entrega.Id}", null), HttpStatusCode.NotFound);
        (await cliente.GetFromJsonAsync<List<UnidadeDTO>>($"api/unidades/por-condominio/{condominio.Id}", Json)).Should().BeEmpty();
    }

    [Fact]
    public async Task Sindico_Nao_Deve_Cadastrar_Em_Outro_Condominio()
    {
        var unidade = await Api.ConsultarAsync(c => c.Unidades.FirstAsync(u => u.Condominio.Nome == "Condomínio Boa Vista"));
        var cliente = await Api.EntrarAsync(SindicoDeOutroCondominio);

        var morador = new { ramal = 1, unidadeId = unidade.Id, pessoa = new { nome = "Novo", cpf = "39053344705", telefone = "11988887777", email = "novo@exemplo.com.br" } };
        var novaUnidade = new { bloco = 1, andar = 1, numero = 1, condominioId = unidade.CondominioId };

        await DeveFalharAsync(await cliente.PostAsJsonAsync("api/moradores", morador), HttpStatusCode.BadRequest);
        await DeveFalharAsync(await cliente.PostAsJsonAsync("api/unidades", novaUnidade), HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Resumo_Filtra_A_Portaria_Sem_Ampliar_O_Acesso_Da_Equipe()
    {
        var id = await Api.ConsultarAsync(c => c.Condominios.Where(x => x.Nome == "Condomínio Boa Vista")
            .Select(x => x.Id).SingleAsync());
        var rota = $"api/moradores/resumo?condominioId={id}";
        var admin = await Api.EntrarAsync(Administrador);
        var outro = await Api.EntrarAsync(SindicoDeOutroCondominio);

        (await admin.GetFromJsonAsync<List<MoradorResumoDTO>>(rota, Json)).Should().ContainSingle().Which.Nome.Should().Be("Ana Souza");
        (await outro.GetFromJsonAsync<List<MoradorResumoDTO>>(rota, Json)).Should().BeEmpty();
    }

    [Fact]
    public async Task Lista_Resumida_Nao_Deve_Conter_Dados_Pessoais()
    {
        var cliente = await Api.EntrarAsync(Porteiro);

        var corpo = await cliente.GetStringAsync("api/moradores/resumo");

        corpo.Should().Contain("Ana Souza").And.NotContain("Paulo Lima");
        corpo.Should().NotContain("05245246023").And.NotContain("morador@exemplo.com.br").And.NotContain("11932567890");
    }

    [Fact]
    public async Task Sindico_Deve_Gerenciar_Apenas_Porteiros_E_Zeladores_Do_Proprio_Condominio()
    {
        var sindico = await Api.EntrarAsync(Sindico);
        var funcionarios = await sindico.GetFromJsonAsync<List<FuncionarioDTO>>("api/funcionarios", Json);

        funcionarios.Should().OnlyContain(f => f.NomeCondominio == "Condomínio Boa Vista");

        var outroSindicoId = await Api.ConsultarAsync(c => c.Funcionarios.Where(f => f.Pessoa.Email == SindicoDeOutroCondominio).Select(f => f.Id).SingleAsync());
        await DeveFalharAsync(await sindico.GetAsync($"api/funcionarios/{outroSindicoId}"), HttpStatusCode.NotFound);

        var proprioSindico = funcionarios.Single(f => f.Pessoa.Email == Sindico);
        await DeveFalharAsync(await sindico.DeleteAsync($"api/funcionarios/{proprioSindico.Id}"), HttpStatusCode.Forbidden);

        var boaVistaId = proprioSindico.CondominioId;
        var novoSindico = new
        {
            cargo = "Sindico",
            dataAdmissao = "2026-01-10",
            condominioId = boaVistaId,
            pessoa = new { nome = "Tentativa Síndico", cpf = "39053344705", telefone = "11977776666", email = "tentativa.sindico@exemplo.com.br" }
        };
        await DeveFalharAsync(await sindico.PostAsJsonAsync("api/funcionarios", novoSindico), HttpStatusCode.Forbidden);

        var novoZelador = new
        {
            cargo = "Zelador",
            dataAdmissao = "2026-01-10",
            condominioId = boaVistaId,
            pessoa = new { nome = "Zelador Local", cpf = "39053344705", telefone = "11977776666", email = "zelador.local@exemplo.com.br" }
        };
        var criado = await LerAsync<FuncionarioDTO>(await sindico.PostAsJsonAsync("api/funcionarios", novoZelador), HttpStatusCode.Created);
        criado.NomeCondominio.Should().Be("Condomínio Boa Vista");
    }
}
