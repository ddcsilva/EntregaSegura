using EntregaSegura.API.Autenticacao;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EntregaSegura.API.Controllers;

[Route("api/funcionarios")]
[Authorize(Roles = PerfisDeAcesso.Administrador)]
public class FuncionariosController : MainController
{
    private readonly IFuncionarioService _funcionarioService;

    public FuncionariosController(IFuncionarioService funcionarioService, INotificadorErros notificadorErros) : base(notificadorErros)
    {
        _funcionarioService = funcionarioService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<FuncionarioDTO>>> ObterTodos()
    {
        return Resposta(await _funcionarioService.ObterTodosAsync());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<FuncionarioDTO>> ObterPorId(int id)
    {
        return Resposta(await _funcionarioService.ObterPorIdAsync(id));
    }

    [HttpPost]
    public async Task<ActionResult<FuncionarioDTO>> Adicionar(FuncionarioDTO funcionarioDTO)
    {
        var criado = await _funcionarioService.AdicionarAsync(funcionarioDTO);
        return RespostaDeCriacao(nameof(ObterPorId), criado, registro => registro.Id);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<FuncionarioDTO>> Atualizar(int id, FuncionarioDTO funcionarioDTO)
    {
        if (!IdsConferem(id, funcionarioDTO.Id)) return Resposta();

        return Resposta(await _funcionarioService.AtualizarAsync(id, funcionarioDTO));
    }

    [HttpPost("{id:int}/reenviar-acesso")]
    public async Task<ActionResult> ReenviarAcesso(int id)
    {
        await _funcionarioService.ReenviarAcessoAsync(id);
        return Resposta();
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult> Remover(int id)
    {
        await _funcionarioService.RemoverAsync(id);
        return Resposta();
    }
}
