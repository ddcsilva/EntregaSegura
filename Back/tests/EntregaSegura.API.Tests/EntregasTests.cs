using System.Net;
using System.Net.Http.Json;
using EntregaSegura.API.Tests.Infra;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Enums;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.API.Tests;

public class EntregasTests : TesteDeApi
{
    [Fact]
    public async Task Ciclo_Completo_De_Uma_Entrega()
    {
        var cliente = await Api.EntrarAsync(Porteiro);

        var entrega = await LerAsync<EntregaDTO>(await cliente.PostAsJsonAsync("api/entregas", await NovaEntregaAsync()), HttpStatusCode.Created);
        entrega.Status.Should().Be(StatusEntrega.Recebida);
        entrega.NomeFuncionario.Should().Be("Carlos Pereira");
        entrega.DataRecebimento.Should().Be(TimeProvider.System.ObterDataDeHoje());

        (await cliente.PutAsync($"api/entregas/notificar-entrega/{entrega.Id}", null)).StatusCode.Should().Be(HttpStatusCode.NoContent);
        Api.Email.Enviados.Should().ContainSingle(e => e.Para == Morador && e.Mensagem.Contains("Transportadora Exemplo"));

        (await cliente.PutAsync($"api/entregas/confirmar-retirada/{entrega.Id}", null)).StatusCode.Should().Be(HttpStatusCode.NoContent);

        var retirada = await cliente.GetFromJsonAsync<EntregaDTO>($"api/entregas/{entrega.Id}", Json);
        retirada.Status.Should().Be(StatusEntrega.Retirada);
        retirada.DataRetirada.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromMinutes(1));
        retirada.DataRetirada.Value.Kind.Should().Be(DateTimeKind.Utc);
    }

    [Fact]
    public async Task Cliente_Nao_Deve_Definir_Status_Nem_Funcionario()
    {
        var sindicoId = await Api.ConsultarAsync(c => c.Funcionarios.Where(f => f.Pessoa.Email == Sindico).Select(f => f.Id).SingleAsync());
        var cliente = await Api.EntrarAsync(Porteiro);
        var nova = await NovaEntregaAsync();
        nova.Status = StatusEntrega.Retirada;
        nova.DataRetirada = DateTime.UtcNow;
        nova.FuncionarioId = sindicoId;

        var criada = await LerAsync<EntregaDTO>(await cliente.PostAsJsonAsync("api/entregas", nova, Json), HttpStatusCode.Created);
        criada.Status.Should().Be(StatusEntrega.Recebida);
        criada.DataRetirada.Should().BeNull();
        criada.NomeFuncionario.Should().Be("Carlos Pereira");

        nova.Id = criada.Id;
        var atualizada = await LerAsync<EntregaDTO>(await cliente.PutAsJsonAsync($"api/entregas/{criada.Id}", nova, Json));
        atualizada.Status.Should().Be(StatusEntrega.Recebida);
        atualizada.NomeFuncionario.Should().Be("Carlos Pereira");
    }

    [Fact]
    public async Task Somente_Entrega_Recebida_Pode_Ser_Removida()
    {
        var cliente = await Api.EntrarAsync(Sindico);

        (await cliente.DeleteAsync($"api/entregas/{await IdDaEntregaAsync(StatusEntrega.Recebida)}")).StatusCode.Should().Be(HttpStatusCode.NoContent);
        await DeveFalharAsync(await cliente.DeleteAsync($"api/entregas/{await IdDaEntregaAsync(StatusEntrega.Notificada)}"), HttpStatusCode.Conflict);
        await DeveFalharAsync(await cliente.DeleteAsync($"api/entregas/{await IdDaEntregaAsync(StatusEntrega.Retirada)}"), HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task Entrega_Retirada_Nao_Deve_Mudar_Mais()
    {
        var id = await IdDaEntregaAsync(StatusEntrega.Retirada);
        var cliente = await Api.EntrarAsync(Sindico);
        var entrega = await cliente.GetFromJsonAsync<EntregaDTO>($"api/entregas/{id}", Json);

        await DeveFalharAsync(await cliente.PutAsync($"api/entregas/notificar-entrega/{id}", null), HttpStatusCode.Conflict);
        await DeveFalharAsync(await cliente.PutAsync($"api/entregas/confirmar-retirada/{id}", null), HttpStatusCode.Conflict);
        await DeveFalharAsync(await cliente.PutAsJsonAsync($"api/entregas/{id}", entrega, Json), HttpStatusCode.Conflict);
        Api.Email.Enviados.Should().BeEmpty();
    }

    [Fact]
    public async Task Falha_No_Email_Deve_Manter_A_Entrega_Como_Recebida()
    {
        var id = await IdDaEntregaAsync(StatusEntrega.Recebida);
        var cliente = await Api.EntrarAsync(Porteiro);
        Api.Email.Falhar = true;

        await DeveFalharAsync(await cliente.PutAsync($"api/entregas/notificar-entrega/{id}", null), HttpStatusCode.BadGateway);

        (await cliente.GetFromJsonAsync<EntregaDTO>($"api/entregas/{id}", Json)).Status.Should().Be(StatusEntrega.Recebida);
    }

    [Fact]
    public async Task Entrega_Deve_Ter_Transportadora_Morador_E_Data_Validos()
    {
        var cliente = await Api.EntrarAsync(Porteiro);
        var moradorAlheio = await Api.ConsultarAsync(c => c.Moradores.Where(m => m.Pessoa.Email == MoradorDeOutroCondominio).Select(m => m.Id).SingleAsync());

        async Task DeveRecusarAsync(Action<EntregaDTO> alterar)
        {
            var entrega = await NovaEntregaAsync();
            alterar(entrega);
            await DeveFalharAsync(await cliente.PostAsJsonAsync("api/entregas", entrega, Json), HttpStatusCode.BadRequest);
        }

        await DeveRecusarAsync(e => e.TransportadoraId = 999);
        await DeveRecusarAsync(e => e.MoradorId = 999);
        await DeveRecusarAsync(e => e.MoradorId = moradorAlheio);
        await DeveRecusarAsync(e => e.Descricao = " ");
        await DeveRecusarAsync(e => e.DataRecebimento = TimeProvider.System.ObterDataDeHoje().AddDays(1));
    }

    [Fact]
    public async Task Administrador_Nao_Deve_Registrar_Entregas()
    {
        var cliente = await Api.EntrarAsync(Administrador);

        await DeveFalharAsync(await cliente.PostAsJsonAsync("api/entregas", await NovaEntregaAsync(), Json), HttpStatusCode.Forbidden);
    }

    private async Task<EntregaDTO> NovaEntregaAsync() => new()
    {
        Descricao = "Caixa grande",
        TransportadoraId = await Api.ConsultarAsync(c => c.Transportadoras.Select(t => t.Id).SingleAsync()),
        MoradorId = await Api.ConsultarAsync(c => c.Moradores.Where(m => m.Pessoa.Email == Morador).Select(m => m.Id).SingleAsync())
    };

    private Task<int> IdDaEntregaAsync(StatusEntrega status)
    {
        return Api.ConsultarAsync(c => c.Entregas
            .Where(e => e.Status == status && e.Morador.Pessoa.Email == Morador)
            .Select(e => e.Id)
            .SingleAsync());
    }
}
