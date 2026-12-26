using System.Net;
using EntregaSegura.API.Tests.Infra;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Models;
using FluentAssertions;

namespace EntregaSegura.API.Tests;

public class ConsultaEntregasTests : TesteDeApi
{
    [Fact]
    public async Task Fila_e_resumo_respeitam_escopo_prazo_e_ordem()
    {
        var cliente = await Api.EntrarAsync(Porteiro);
        (await cliente.GetAsync("api/entregas/tiquetes?status=pendentes")).StatusCode.Should().Be(HttpStatusCode.Forbidden);
        var todas = await LerAsync<EntregaDTO[]>(await cliente.GetAsync("api/entregas"));
        var resumo = await LerAsync<ResumoEntregas>(await cliente.GetAsync("api/entregas/resumo"));
        var atrasadas = todas.Where(e => e.Atrasada && e.Status != StatusEntrega.Retirada)
            .OrderBy(e => e.DataRecebimento).ThenByDescending(e => e.Id).ToArray();
        var pagina = await LerAsync<PaginaEntregas<EntregaDTO>>(
            await cliente.GetAsync("api/entregas/pagina?status=atrasadas&itens=1"));
        pagina.Total.Should().Be(atrasadas.Length);
        pagina.Itens.Select(e => e.Id).Should().Equal(atrasadas.Take(1).Select(e => e.Id));
        resumo.Locais.Sum(l => l.Atrasadas).Should().Be(atrasadas.Length);
        resumo.Locais.Sum(l => l.Recebidas + l.Notificadas).Should().Be(todas.Count(e => e.Status != StatusEntrega.Retirada));
        var fora = await LerAsync<PaginaEntregas<EntregaDTO>>(await cliente.GetAsync("api/entregas/pagina?condominio=2"));
        fora.Total.Should().Be(0);
    }

    [Fact]
    public async Task Morador_nao_acessa_resumo_nem_busca_de_vizinhos()
    {
        var cliente = await Api.EntrarAsync(Morador);
        (await cliente.GetAsync("api/entregas/resumo")).StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await cliente.GetAsync("api/condominios/1/mapa/moradores?nome=ana")).StatusCode.Should().Be(HttpStatusCode.Forbidden);
        var pagina = await LerAsync<PaginaEntregas<EntregaDTO>>(await cliente.GetAsync("api/entregas/pagina?status=pendentes"));
        var tiquetes = await LerAsync<PaginaEntregas<EntregaDTO>>(await cliente.GetAsync("api/entregas/tiquetes?status=pendentes"));
        tiquetes.Itens.Select(e => e.Id).Should().Equal(pagina.Itens.Select(e => e.Id));
        tiquetes.Itens.Should().OnlyContain(e => e.EmailMorador == null && e.CodigoRetirada != null);
        pagina.Itens.Should().OnlyContain(e => e.Status != StatusEntrega.Retirada && !e.Autorizada);
    }
}
