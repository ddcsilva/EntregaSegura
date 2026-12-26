using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EntregaSegura.API.Tests.Infra;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Domain.Enums;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.API.Tests;

public class MapaEAutorizacoesTests : TesteDeApi
{
    private async Task<EntregaDTO> Pendente(HttpClient cliente) =>
        (await cliente.GetFromJsonAsync<EntregaDTO[]>("api/entregas", Json)).First(e => e.Status == StatusEntrega.Recebida);

    [Fact]
    public async Task Mudanca_Preserva_Fila_Origem_Historico_E_Lembrete()
    {
        var titular = await Api.EntrarAsync(Morador);
        var antigo = await Api.EntrarAsync(Sindico);
        var novo = await Api.EntrarAsync(SindicoDeOutroCondominio);
        var admin = await Api.EntrarAsync(Administrador);
        var e = await Pendente(titular);
        var pessoa = await admin.GetFromJsonAsync<MoradorDTO>($"api/moradores/{e.MoradorId}", Json);
        var destino = await Pendente(novo);
        pessoa.UnidadeId = destino.UnidadeOrigemId.Value;
        pessoa.CondominioId = destino.CondominioId;
        (await admin.PutAsJsonAsync($"api/moradores/{pessoa.Id}", pessoa, Json)).EnsureSuccessStatusCode();
        var rota = $"api/entregas/{e.Id}";
        (await novo.GetAsync(rota)).StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await (await Api.EntrarAsync(MoradorDeOutroCondominio)).GetAsync(rota)).StatusCode.Should().Be(HttpStatusCode.NotFound);
        var dto = await antigo.GetFromJsonAsync<EntregaDTO>(rota, Json);
        dto.Observacoes = "Mesmo local";
        (await antigo.PutAsJsonAsync(rota, dto, Json)).EnsureSuccessStatusCode();
        (await antigo.PutAsync($"api/entregas/notificar-entrega/{e.Id}", null)).EnsureSuccessStatusCode();
        Api.Email.Enviados.Last().Mensagem.Should().Contain(e.NomeCondominio).And.NotContain(destino.NomeCondominio);
        var mapa = $"api/condominios/{e.CondominioId}/mapa";
        (await novo.GetAsync(mapa)).StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await titular.GetAsync(mapa)).StatusCode.Should().Be(HttpStatusCode.Forbidden);
        var resumo = await antigo.GetFromJsonAsync<JsonElement>(mapa);
        resumo.GetProperty("pendentes").GetInt32().Should().Be(2);
        resumo.ToString().Should().NotContain("telefone").And.NotContain(e.NomeMorador);
        var ficha = await antigo.GetFromJsonAsync<JsonElement>($"{mapa}/{e.UnidadeOrigemId}");
        ficha.GetProperty("moradores").GetArrayLength().Should().Be(0);
        ficha.GetProperty("pendentes").GetArrayLength().Should().Be(2);
        var atualizado = await (await Api.EntrarAsync(Morador)).GetFromJsonAsync<EntregaDTO>(rota, Json);
        atualizado.CodigoRetirada.Should().Be(e.CodigoRetirada);
        (await antigo.PutAsJsonAsync($"api/entregas/confirmar-retirada/{e.Id}", new { e.CodigoRetirada })).EnsureSuccessStatusCode();
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Autorizacao_Individual_E_Revogacao(bool revogar)
    {
        var titular = await Api.EntrarAsync(Morador);
        var outro = await Api.EntrarAsync(MoradorDeOutroCondominio);
        var equipe = await Api.EntrarAsync(Porteiro);
        var e = await Pendente(titular);
        var rota = $"api/entregas/{e.Id}";
        var autorizar = rota + "/autorizacoes";
        var baixa = $"api/entregas/confirmar-retirada/{e.Id}";
        (await outro.GetAsync(rota)).StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await titular.PostAsJsonAsync(autorizar, new { email = MoradorDeOutroCondominio })).EnsureSuccessStatusCode();
        var acesso = await outro.GetFromJsonAsync<EntregaDTO>(rota, Json);
        acesso.Autorizada.Should().BeTrue();
        acesso.CodigoRetirada.Should().NotBeNull().And.NotBe(e.CodigoRetirada);
        acesso.EmailMorador.Should().BeNull();
        (await outro.PostAsJsonAsync(autorizar, new { email = Morador })).StatusCode.Should().Be(HttpStatusCode.NotFound);
        var fila = await equipe.GetFromJsonAsync<EntregaDTO>(rota, Json);
        fila.CodigoRetirada.Should().BeNull();
        var autorizacaoId = fila.Autorizacoes.Single().Id;
        (await equipe.PutAsJsonAsync(baixa, new { autorizacaoId, acesso.CodigoRetirada })).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await equipe.PutAsJsonAsync(baixa, new { autorizacaoId, e.CodigoRetirada, documentoConferido = true })).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        if (revogar) (await titular.DeleteAsync($"{autorizar}/{autorizacaoId}")).EnsureSuccessStatusCode();
        var resposta = await equipe.PutAsJsonAsync(baixa, new { autorizacaoId, acesso.CodigoRetirada, documentoConferido = true });
        resposta.StatusCode.Should().Be(revogar ? HttpStatusCode.BadRequest : HttpStatusCode.NoContent);
        (await outro.GetAsync(rota)).StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await titular.GetFromJsonAsync<EntregaDTO>(rota, Json)).Status.Should().Be(revogar ? StatusEntrega.Recebida : StatusEntrega.Retirada);
    }

    [Fact]
    public async Task Convite_Externo_Reenvio_Sem_Duplicar_E_Expiracao()
    {
        var titular = await Api.EntrarAsync(Morador);
        var e = await Pendente(titular);
        var rota = $"api/entregas/{e.Id}/autorizacoes";
        Api.Email.Falhar = true;
        var pedido = await LerAsync<JsonElement>(await titular.PostAsJsonAsync(rota,
            new { email = "teste@example.org", nome = "Pessoa Externa", externa = true }));
        pedido.GetProperty("enviada").GetBoolean().Should().BeFalse();
        Api.Email.Falhar = false;
        var id = pedido.GetProperty("id").GetInt32();
        (await titular.PostAsync($"{rota}/{id}/reenviar", null)).EnsureSuccessStatusCode();
        var token = Api.Email.Enviados.Single().Mensagem.Split('#').Last();
        var anonimo = Api.CriarCliente();
        var convite = await LerAsync<JsonElement>(await anonimo.PostAsJsonAsync("api/convite", token));
        convite.GetProperty("codigo").GetString().Should().NotBe(e.CodigoRetirada);
        convite.ToString().Should().NotContain(e.NomeMorador);
        await Api.ConsultarAsync(async db =>
        {
            var entrega = await db.Entregas.Include(x => x.Autorizacoes).SingleAsync(x => x.Id == e.Id);
            db.Entry(entrega.Autorizacoes.Single()).Property(a => a.ExpiraEm).CurrentValue = DateTime.UtcNow.AddMinutes(-1);
            return await db.SaveChangesAsync();
        });
        (await anonimo.PostAsJsonAsync("api/convite", token)).StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Corrigir_Destinatario_Cancela_Convites_E_Exige_Novo_Aviso()
    {
        var titular = await Api.EntrarAsync(Morador);
        var equipe = await Api.EntrarAsync(Porteiro);
        var e = (await titular.GetFromJsonAsync<EntregaDTO[]>("api/entregas", Json)).First(x => x.Status == StatusEntrega.Notificada);
        var rota = $"api/entregas/{e.Id}";
        var outro = await Pendente(await Api.EntrarAsync(MoradorDeOutroCondominio));
        await Api.ConsultarAsync(async db =>
        {
            var pessoa = await db.Moradores.SingleAsync(m => m.Id == outro.MoradorId);
            pessoa.Atualizar(pessoa.Ramal, e.UnidadeOrigemId.Value);
            return await db.SaveChangesAsync();
        });
        var vizinho = await Api.EntrarAsync(MoradorDeOutroCondominio);
        (await vizinho.GetAsync(rota)).StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await titular.PostAsJsonAsync(rota + "/autorizacoes", new { externa = true, nome = "Convidado", email = "fora@example.org" })).EnsureSuccessStatusCode();
        var chave = Api.Email.Enviados.Single().Mensagem.Split('#').Last();
        var dados = await equipe.GetFromJsonAsync<EntregaDTO>(rota, Json);
        dados.MoradorId = outro.MoradorId;
        (await equipe.PutAsJsonAsync(rota, dados, Json)).EnsureSuccessStatusCode();
        (await Api.CriarCliente().PostAsJsonAsync("api/convite", chave)).StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await titular.GetAsync(rota)).StatusCode.Should().Be(HttpStatusCode.NotFound);
        var atualizado = await vizinho.GetFromJsonAsync<EntregaDTO>(rota, Json);
        atualizado.CodigoRetirada.Should().NotBe(e.CodigoRetirada);
        atualizado.Status.Should().Be(StatusEntrega.Recebida);
        atualizado.Correcoes.Should().HaveCount(1);
        atualizado.Autorizacoes.Should().BeEmpty();
        atualizado.DataNotificacao.Should().BeNull();
        (await equipe.PutAsJsonAsync($"api/entregas/confirmar-retirada/{e.Id}",
            new { destinatarioId = e.MoradorId, documentoConferido = true, motivoSemCodigo = "Antigo" }))
            .StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task Convidado_Externo_Precisa_Do_Proprio_Codigo_E_Documento()
    {
        var titular = await Api.EntrarAsync(Morador);
        var equipe = await Api.EntrarAsync(Porteiro);
        var e = await Pendente(titular);
        var rota = $"api/entregas/{e.Id}";
        var pedido = await LerAsync<JsonElement>(await titular.PostAsJsonAsync(rota + "/autorizacoes",
            new { email = "fora@example.org", nome = "Convidado", externa = true }));
        var autorizacaoId = pedido.GetProperty("id").GetInt32();
        var chave = Api.Email.Enviados.Single().Mensagem.Split('#').Last();
        var anonimo = Api.CriarCliente();
        var convite = await LerAsync<JsonElement>(await anonimo.PostAsJsonAsync("api/convite", chave));
        var codigoRetirada = convite.GetProperty("codigo").GetString();
        var baixa = $"api/entregas/confirmar-retirada/{e.Id}";
        (await equipe.PutAsync(baixa, null)).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await equipe.PutAsJsonAsync(baixa, new { documentoConferido = true })).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await equipe.PutAsJsonAsync(baixa, new { retiradoPor = "Outro", e.CodigoRetirada })).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await equipe.PutAsJsonAsync(baixa, new { autorizacaoId, codigoRetirada })).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await equipe.PutAsJsonAsync(baixa, new { autorizacaoId, codigoRetirada, documentoConferido = true })).EnsureSuccessStatusCode();
        var fim = await titular.GetFromJsonAsync<EntregaDTO>(rota, Json);
        fim.RetiradoPor.Should().Be("Convidado");
        fim.DocumentoConferido.Should().BeTrue();
        fim.CodigoRetirada.Should().BeNull();
        (await anonimo.PostAsJsonAsync("api/convite", chave)).StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}
