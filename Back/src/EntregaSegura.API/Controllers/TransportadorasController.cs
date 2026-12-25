using EntregaSegura.API.Autenticacao;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EntregaSegura.API.Controllers;

[Route("api/transportadoras")]
[Authorize(Roles = PerfisDeAcesso.Equipe)]
public class TransportadorasController : MainController
{
    private readonly ITransportadoraService _transportadoraService;

    public TransportadorasController(ITransportadoraService transportadoraService, INotificadorErros notificadorErros) : base(notificadorErros)
    {
        _transportadoraService = transportadoraService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TransportadoraDTO>>> ObterTodas()
    {
        return Resposta(await _transportadoraService.ObterTodasAsync());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<TransportadoraDTO>> ObterPorId(int id)
    {
        return Resposta(await _transportadoraService.ObterPorIdAsync(id));
    }

    [HttpPost]
    public async Task<ActionResult<TransportadoraDTO>> Adicionar(TransportadoraDTO transportadoraDTO)
    {
        var criado = await _transportadoraService.AdicionarAsync(transportadoraDTO);
        return RespostaDeCriacao(nameof(ObterPorId), criado, registro => registro.Id);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<TransportadoraDTO>> Atualizar(int id, TransportadoraDTO transportadoraDTO)
    {
        if (!IdsConferem(id, transportadoraDTO.Id)) return Resposta();

        return Resposta(await _transportadoraService.AtualizarAsync(id, transportadoraDTO));
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult> Remover(int id)
    {
        await _transportadoraService.RemoverAsync(id);
        return Resposta();
    }
}
