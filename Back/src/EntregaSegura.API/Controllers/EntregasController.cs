using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Models;
using EntregaSegura.API.Autenticacao;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace EntregaSegura.API.Controllers;

/// <summary>As consultas trazem só o que o usuário logado pode ver: as encomendas próprias ou autorizadas e a portaria da equipe.</summary>
[Route("api/entregas")]
public class EntregasController : MainController
{
    private readonly IEntregaService _entregaService;

    public EntregasController(IEntregaService entregaService, INotificadorErros notificadorErros) : base(notificadorErros)
    {
        _entregaService = entregaService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<EntregaDTO>>> ObterTodas()
    {
        return Resposta(await _entregaService.ObterTodasAsync());
    }

    [HttpGet("volumes-por-transportadora")]
    [Authorize(Roles = PerfisDeAcesso.Equipe)]
    public async Task<ActionResult<Dictionary<int, int>>> Volumes(CancellationToken token) =>
        Resposta(await _entregaService.VolumesAsync(token));

    [HttpGet("resumo")]
    [Authorize(Roles = PerfisDeAcesso.Equipe)]
    public async Task<ActionResult<ResumoEntregas>> Resumo(CancellationToken token) =>
        Resposta(await _entregaService.ResumirAsync(token));

    [HttpGet("tiquetes")]
    [Authorize(Roles = nameof(PerfilUsuario.Morador))]
    public async Task<IActionResult> Tiquetes(string status, CancellationToken token)
    {
        if (status is not ("pendentes" or "retirada" or "autorizacoes")) return BadRequest();
        var pagina = await _entregaService.PaginarAsync(new ConsultaEntregas(
            Status: status, Itens: status == "retirada" ? 5 : 6), token);
        return Resposta(new
        {
            pagina.Total,
            Itens = pagina.Itens.Select(e => new
            {
                e.Id, e.Descricao, e.NomeCondominio, e.CondominioId, e.NomeTransportadora,
                e.Observacoes, e.Status, e.DataRecebimento, e.DataRetirada, e.Atrasada,
                e.Autorizada, e.Validade, e.Autorizacoes, e.CodigoRetirada
            })
        });
    }

    [HttpGet("pagina")]
    public async Task<ActionResult<PaginaEntregas<EntregaDTO>>> Pagina([FromQuery] ConsultaEntregas filtro, CancellationToken token)
    {
        if (filtro.Pesquisa?.Length > 160) return BadRequest();
        return Resposta(await _entregaService.PaginarAsync(filtro, token));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<EntregaDTO>> ObterPorId(int id)
    {
        return Resposta(await _entregaService.ObterPorIdAsync(id));
    }

    [HttpPost]
    [Authorize(Roles = PerfisDeAcesso.Equipe)]
    public async Task<ActionResult<EntregaDTO>> Adicionar(EntregaDTO entregaDTO)
    {
        var criado = await _entregaService.AdicionarAsync(entregaDTO);
        return RespostaDeCriacao(nameof(ObterPorId), criado, registro => registro.Id);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = PerfisDeAcesso.Equipe)]
    public async Task<ActionResult<EntregaDTO>> Atualizar(int id, EntregaDTO entregaDTO)
    {
        if (!IdsConferem(id, entregaDTO.Id)) return Resposta();

        return Resposta(await _entregaService.AtualizarAsync(id, entregaDTO));
    }

    [HttpPut("confirmar-retirada/{id:int}")]
    [Authorize(Roles = PerfisDeAcesso.Equipe)]
    public async Task<ActionResult> ConfirmarRetirada(
        int id,
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ConfirmarRetiradaDTO dados = null)
    {
        await _entregaService.ConfirmarRetiradaAsync(id, dados);
        return Resposta();
    }

    [HttpPut("notificar-entrega/{id:int}")]
    [Authorize(Roles = PerfisDeAcesso.Equipe)]
    public async Task<ActionResult> Notificar(int id)
    {
        await _entregaService.NotificarAsync(id);
        return Resposta();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = PerfisDeAcesso.Equipe)]
    public async Task<ActionResult> Remover(int id)
    {
        await _entregaService.RemoverAsync(id);
        return Resposta();
    }
}
