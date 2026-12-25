using EntregaSegura.API.Autenticacao;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace EntregaSegura.API.Controllers;

/// <summary>As consultas trazem só o que o usuário logado pode ver: a unidade do morador ou o condomínio da equipe.</summary>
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
