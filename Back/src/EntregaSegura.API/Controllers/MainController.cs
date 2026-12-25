using EntregaSegura.API.Erros;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EntregaSegura.API.Controllers;

[ApiController]
[Authorize]
public abstract class MainController : ControllerBase
{
    private readonly INotificadorErros _notificadorErros;

    protected MainController(INotificadorErros notificadorErros)
    {
        _notificadorErros = notificadorErros;
    }

    protected ActionResult Resposta(object resultado = null)
    {
        if (_notificadorErros.TemNotificacoes()) return RespostaComErros();

        return resultado is null ? NoContent() : Ok(resultado);
    }

    /// <param name="acao">Ação que consulta o registro criado.</param>
    /// <param name="obterId">Só é chamado quando não há erros, porque neste caso o registro é nulo.</param>
    protected ActionResult RespostaDeCriacao<T>(string acao, T registro, Func<T, int> obterId)
    {
        if (_notificadorErros.TemNotificacoes()) return RespostaComErros();

        return CreatedAtAction(acao, new { id = obterId(registro) }, registro);
    }

    protected bool IdsConferem(int idDaRota, int idDoCorpo)
    {
        if (idDaRota == idDoCorpo) return true;

        NotificarErro("O Id informado na rota é diferente do Id enviado no corpo da requisição.");
        return false;
    }

    protected void NotificarErro(string mensagem)
    {
        _notificadorErros.Handle(new NotificacaoErros(mensagem));
    }

    private ObjectResult RespostaComErros()
    {
        var notificacoes = _notificadorErros.ObterNotificacoes();

        var status = notificacoes[0].Tipo switch
        {
            TipoErro.NaoAutenticado => StatusCodes.Status401Unauthorized,
            TipoErro.AcessoNegado => StatusCodes.Status403Forbidden,
            TipoErro.NaoEncontrado => StatusCodes.Status404NotFound,
            TipoErro.Conflito => StatusCodes.Status409Conflict,
            TipoErro.ServicoExterno => StatusCodes.Status502BadGateway,
            _ => StatusCodes.Status400BadRequest
        };

        return StatusCode(status, new RespostaDeErro(notificacoes.Select(n => n.Mensagem).ToArray()));
    }
}
