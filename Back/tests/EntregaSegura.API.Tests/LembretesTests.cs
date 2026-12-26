using System.Net;
using System.Net.Http.Json;
using EntregaSegura.API.Tests.Infra;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Services;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace EntregaSegura.API.Tests;

public class LembretesTests : TesteDeApi
{
    private async Task<int[]> Pendentes()
    {
        await using var escopo = Api.Services.CreateAsyncScope();
        return await escopo.ServiceProvider.GetRequiredService<IEntregaRepository>()
            .ObterIdsParaLembreteAsync(DateTime.UtcNow, CancellationToken.None);
    }

    private async Task Processar(int id)
    {
        await using var escopo = Api.Services.CreateAsyncScope();
        await escopo.ServiceProvider.GetRequiredService<EnvioDeAvisos>().ProcessarLembreteAsync(id);
    }

    [Fact]
    public async Task Envia_Uma_Vez_Mesmo_Com_Duas_Execucoes_E_Mantem_Aviso_Original()
    {
        var id = (await Pendentes()).Single();
        await Processar(id);
        await Processar(id);

        (await Pendentes()).Should().BeEmpty();
        Api.Email.Enviados.Should().ContainSingle(e => e.Para == Morador && e.Assunto.Contains("Lembrete"));
        var cliente = await Api.EntrarAsync(Porteiro);
        var dados = await LerAsync<EntregaDTO>(await cliente.GetAsync($"api/entregas/{id}"));
        dados.HistoricoAvisos.Select(a => a.Tipo).Should().Equal(TipoAviso.Inicial, TipoAviso.Lembrete);
        dados.HistoricoAvisos.Should().OnlyContain(a => a.Enviado == true);
        dados.PrevisaoLembrete.Should().BeNull();
        dados.CodigoRetirada.Should().BeNull();
    }

    [Fact]
    public async Task Falha_Fica_Visivel_Sem_Repetir_Automaticamente_E_Permite_Reenvio_Manual()
    {
        var id = (await Pendentes()).Single();
        var cliente = await Api.EntrarAsync(Porteiro);
        var original = await LerAsync<EntregaDTO>(await cliente.GetAsync($"api/entregas/{id}"));
        Api.Email.Falhar = true;
        await Processar(id);
        Api.Email.Falhar = false;
        await Processar(id);

        var falha = await LerAsync<EntregaDTO>(await cliente.GetAsync($"api/entregas/{id}"));
        falha.DataNotificacao.Should().Be(original.DataNotificacao);
        falha.UltimoAviso.Enviado.Should().BeFalse();
        falha.Status.Should().Be(StatusEntrega.Notificada);
        Api.Email.Enviados.Should().BeEmpty();
        (await cliente.PutAsync($"api/entregas/notificar-entrega/{id}", null)).EnsureSuccessStatusCode();
        var atualizado = await LerAsync<EntregaDTO>(await cliente.GetAsync($"api/entregas/{id}"));
        atualizado.UltimoAviso.Tipo.Should().Be(TipoAviso.Reenvio);
        atualizado.PrevisaoLembrete.Should().BeNull();
        atualizado.HistoricoAvisos.Should().HaveCount(3);
    }

    [Theory]
    [InlineData("confirmar-retirada")]
    [InlineData("notificar-entrega")]
    public async Task Revalida_Entrega_Que_Foi_Retirada_Ou_Reavisada_Apos_Selecao(string acao)
    {
        var id = (await Pendentes()).Single();
        var cliente = await Api.EntrarAsync(Porteiro);
        (await cliente.PutAsJsonAsync($"api/entregas/{acao}/{id}", new { documentoConferido=true, motivoSemCodigo="Esqueceu o código" })).EnsureSuccessStatusCode();
        await Processar(id);
        (await Pendentes()).Should().BeEmpty();
        Api.Email.Enviados.Should().NotContain(e => e.Assunto.Contains("Lembrete"));
        var dados = await LerAsync<EntregaDTO>(await cliente.GetAsync($"api/entregas/{id}"));
        if (acao == "notificar-entrega")
            dados.PrevisaoLembrete.Should().Be(dados.DataNotificacao.Value.AddHours(72));
        else
            dados.PrevisaoLembrete.Should().BeNull();
    }

    [Fact]
    public async Task Sindico_Altera_Prazos_Do_Proprio_Condominio_E_Pode_Desligar_Os_Lembretes()
    {
        var id = (await Pendentes()).Single();
        var cliente = await Api.EntrarAsync(Sindico);
        var condominio = (await LerAsync<CondominioDTO[]>(await cliente.GetAsync("api/condominios"))).Single();
        var url = $"api/condominios/{condominio.Id}";
        condominio.DiasParaAtraso = 5;
        condominio.HorasParaLembrete = 120;
        (await cliente.PutAsJsonAsync(url, condominio)).EnsureSuccessStatusCode();
        (await Pendentes()).Should().BeEmpty();
        var dados = await LerAsync<EntregaDTO>(await cliente.GetAsync($"api/entregas/{id}"));
        dados.DiasParaAtraso.Should().Be(5);
        dados.PrevisaoLembrete.Should().Be(dados.DataNotificacao.Value.AddHours(120));
        condominio.HorasParaLembrete = 0;
        (await cliente.PutAsJsonAsync(url, condominio)).EnsureSuccessStatusCode();
        await Processar(id);
        (await Pendentes()).Should().BeEmpty();
        Api.Email.Enviados.Should().BeEmpty();
        condominio.HorasParaLembrete = -1;
        await DeveFalharAsync(await cliente.PutAsJsonAsync(url, condominio), HttpStatusCode.BadRequest);
        condominio.HorasParaLembrete = 72;
        condominio.DiasParaAtraso = 31;
        await DeveFalharAsync(await cliente.PutAsJsonAsync(url, condominio), HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Indice_Recusa_Dois_Lembretes_Do_Mesmo_Destinatario()
    {
        var id = (await Pendentes()).Single();
        await using var escopo = Api.Services.CreateAsyncScope();
        var repo = escopo.ServiceProvider.GetRequiredService<IEntregaRepository>();
        var antiga = await repo.ObterComDetalhesAsync(id, true);
        await Processar(id);
        antiga.IniciarAviso(DateTime.UtcNow, true);
        // O SQLite dos testes informa a violação do índice antes de tentar atualizar a entrega.
        var erro = await repo.Invoking(r => r.SalvarAlteracoesAsync()).Should().ThrowAsync<DbUpdateException>();
        erro.Which.InnerException.Message.Should().Contain("UNIQUE constraint failed");
        Api.Email.Enviados.Should().ContainSingle();
    }

    [Fact]
    public async Task Reserva_Persistida_Bloqueia_Envio_Concorrente_E_Nao_Repete_Resultado_Desconhecido()
    {
        var id = (await Pendentes()).Single();
        await using var primeiro = Api.Services.CreateAsyncScope();
        await using var segundo = Api.Services.CreateAsyncScope();
        var repo = primeiro.ServiceProvider.GetRequiredService<IEntregaRepository>();
        var concorrente = segundo.ServiceProvider.GetRequiredService<IEntregaRepository>();
        var entrega = await repo.ObterComDetalhesAsync(id, true);
        var antiga = await concorrente.ObterComDetalhesAsync(id, true);
        entrega.IniciarAviso(DateTime.UtcNow, true);
        await repo.SalvarAlteracoesAsync();
        // Um reenvio manual disputa a reserva sem depender do índice exclusivo de lembretes.
        antiga.IniciarAviso(DateTime.UtcNow, false);
        await concorrente.Invoking(r => r.SalvarAlteracoesAsync()).Should().ThrowAsync<ConflitoDeDadosException>();
        var cliente = await Api.EntrarAsync(Porteiro);
        await DeveFalharAsync(await cliente.PutAsync($"api/entregas/confirmar-retirada/{id}", null), HttpStatusCode.Conflict);
        var futuros = await repo.ObterIdsParaLembreteAsync(DateTime.UtcNow.AddDays(1), CancellationToken.None);
        futuros.Should().NotContain(id);
        Api.Email.Enviados.Should().BeEmpty();
    }
}
