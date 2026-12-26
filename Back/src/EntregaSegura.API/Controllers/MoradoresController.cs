using EntregaSegura.API.Autenticacao;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EntregaSegura.API.Controllers;

[Route("api/moradores")]
public class MoradoresController : MainController
{
    private readonly IMoradorService _moradorService;

    public MoradoresController(IMoradorService moradorService, INotificadorErros notificadorErros) : base(notificadorErros)
    {
        _moradorService = moradorService;
    }

    [HttpGet]
    [Authorize(Roles = PerfisDeAcesso.Gestao)]
    public async Task<ActionResult<IEnumerable<MoradorDTO>>> ObterTodos()
    {
        return Resposta(await _moradorService.ObterTodosAsync());
    }

    /// <summary>Lista para escolher o destinatário de uma entrega, sem dados pessoais.</summary>
    [HttpGet("resumo")]
    [Authorize(Roles = PerfisDeAcesso.Equipe)]
    public async Task<ActionResult<IEnumerable<MoradorResumoDTO>>> ObterResumo([FromQuery] int? condominioId)
    {
        return Resposta(await _moradorService.ObterResumoAsync(condominioId));
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = PerfisDeAcesso.Gestao)]
    public async Task<ActionResult<MoradorDTO>> ObterPorId(int id)
    {
        return Resposta(await _moradorService.ObterPorIdAsync(id));
    }

    [HttpPost]
    [Authorize(Roles = PerfisDeAcesso.Gestao)]
    public async Task<ActionResult<MoradorDTO>> Adicionar(MoradorDTO moradorDTO)
    {
        var criado = await _moradorService.AdicionarAsync(moradorDTO);
        return RespostaDeCriacao(nameof(ObterPorId), criado, registro => registro.Id);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = PerfisDeAcesso.Gestao)]
    public async Task<ActionResult<MoradorDTO>> Atualizar(int id, MoradorDTO moradorDTO)
    {
        if (!IdsConferem(id, moradorDTO.Id)) return Resposta();

        return Resposta(await _moradorService.AtualizarAsync(id, moradorDTO));
    }

    [HttpPost("{id:int}/reenviar-acesso")]
    [Authorize(Roles = PerfisDeAcesso.Gestao)]
    public async Task<ActionResult> ReenviarAcesso(int id)
    {
        await _moradorService.ReenviarAcessoAsync(id);
        return Resposta();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = PerfisDeAcesso.Gestao)]
    public async Task<ActionResult> Remover(int id)
    {
        await _moradorService.RemoverAsync(id);
        return Resposta();
    }
}
