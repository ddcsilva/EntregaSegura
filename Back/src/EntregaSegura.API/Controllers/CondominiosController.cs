using EntregaSegura.API.Autenticacao;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EntregaSegura.API.Controllers;

[Route("api/condominios")]
[Authorize(Roles = PerfisDeAcesso.Gestao)]
public class CondominiosController : MainController
{
    private readonly ICondominioService _condominioService;

    public CondominiosController(ICondominioService condominioService, INotificadorErros notificadorErros) : base(notificadorErros)
    {
        _condominioService = condominioService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CondominioDTO>>> ObterTodos()
    {
        return Resposta(await _condominioService.ObterTodosAsync());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CondominioDTO>> ObterPorId(int id)
    {
        return Resposta(await _condominioService.ObterPorIdAsync(id));
    }

    [HttpPost]
    [Authorize(Roles = PerfisDeAcesso.Administrador)]
    public async Task<ActionResult<CondominioDTO>> Adicionar(CondominioDTO condominioDTO)
    {
        var criado = await _condominioService.AdicionarAsync(condominioDTO);
        return RespostaDeCriacao(nameof(ObterPorId), criado, registro => registro.Id);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<CondominioDTO>> Atualizar(int id, CondominioDTO condominioDTO)
    {
        if (!IdsConferem(id, condominioDTO.Id)) return Resposta();

        return Resposta(await _condominioService.AtualizarAsync(id, condominioDTO));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = PerfisDeAcesso.Administrador)]
    public async Task<ActionResult> Remover(int id)
    {
        await _condominioService.RemoverAsync(id);
        return Resposta();
    }
}
