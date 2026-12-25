using EntregaSegura.API.Autenticacao;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EntregaSegura.API.Controllers;

[Route("api/unidades")]
[Authorize(Roles = PerfisDeAcesso.Gestao)]
public class UnidadesController : MainController
{
    private readonly IUnidadeService _unidadeService;

    public UnidadesController(IUnidadeService unidadeService, INotificadorErros notificadorErros) : base(notificadorErros)
    {
        _unidadeService = unidadeService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<UnidadeDTO>>> ObterTodas()
    {
        return Resposta(await _unidadeService.ObterTodasAsync());
    }

    [HttpGet("por-condominio/{condominioId:int}")]
    public async Task<ActionResult<IEnumerable<UnidadeDTO>>> ObterPorCondominio(int condominioId)
    {
        return Resposta(await _unidadeService.ObterPorCondominioAsync(condominioId));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<UnidadeDTO>> ObterPorId(int id)
    {
        return Resposta(await _unidadeService.ObterPorIdAsync(id));
    }

    [HttpPost]
    public async Task<ActionResult<UnidadeDTO>> Adicionar(UnidadeDTO unidadeDTO)
    {
        var criado = await _unidadeService.AdicionarAsync(unidadeDTO);
        return RespostaDeCriacao(nameof(ObterPorId), criado, registro => registro.Id);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<UnidadeDTO>> Atualizar(int id, UnidadeDTO unidadeDTO)
    {
        if (!IdsConferem(id, unidadeDTO.Id)) return Resposta();

        return Resposta(await _unidadeService.AtualizarAsync(id, unidadeDTO));
    }

    [HttpPost("adicionar-em-massa")]
    public async Task<ActionResult> AdicionarEmMassa(UnidadesEmMassaDTO unidadesDTO)
    {
        await _unidadeService.AdicionarEmMassaAsync(unidadesDTO);
        return Resposta();
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult> Remover(int id)
    {
        await _unidadeService.RemoverAsync(id);
        return Resposta();
    }
}
