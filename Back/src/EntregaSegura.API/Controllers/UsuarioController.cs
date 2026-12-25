using EntregaSegura.API.Autenticacao;
using EntregaSegura.API.Extensions;
using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace EntregaSegura.API.Controllers;

/// <summary>Tudo aqui se refere ao próprio usuário logado; não há como informar outro.</summary>
[Route("api/usuario")]
public class UsuarioController : MainController
{
    private const int TamanhoMaximoDaFoto = 2 * 1024 * 1024;

    // Folga para os cabeçalhos do formulário e para responder com uma mensagem clara perto do limite
    private const int TamanhoMaximoDaRequisicao = 2 * TamanhoMaximoDaFoto;

    private readonly IUsuarioService _usuarioService;

    public UsuarioController(IUsuarioService usuarioService, INotificadorErros notificadorErros) : base(notificadorErros)
    {
        _usuarioService = usuarioService;
    }

    [HttpPost("autenticacao")]
    [AllowAnonymous]
    [EnableRateLimiting(ApiExtensions.LimiteDeAutenticacao)]
    public async Task<ActionResult<TokenDTO>> Autenticar(CredenciaisDTO credenciaisDTO)
    {
        return Resposta(await _usuarioService.AutenticarAsync(credenciaisDTO));
    }

    [HttpGet("me")]
    [PermiteSenhaProvisoria]
    public async Task<ActionResult<UsuarioLogadoDTO>> ObterUsuarioLogado()
    {
        return Resposta(await _usuarioService.ObterUsuarioLogadoAsync());
    }

    [HttpPut("senha")]
    [PermiteSenhaProvisoria]
    [EnableRateLimiting(ApiExtensions.LimiteDeAutenticacao)]
    public async Task<ActionResult<TokenDTO>> AlterarSenha(AlterarSenhaDTO alterarSenhaDTO)
    {
        return Resposta(await _usuarioService.AlterarSenhaAsync(alterarSenhaDTO));
    }

    [HttpPost("foto")]
    [RequestSizeLimit(TamanhoMaximoDaRequisicao)]
    public async Task<ActionResult> AtualizarFoto(IFormFile foto)
    {
        if (foto is null || foto.Length is 0 or > TamanhoMaximoDaFoto)
        {
            NotificarErro("Envie uma foto de até 2 MB.");
            return Resposta();
        }

        await using var conteudo = foto.OpenReadStream();
        var caminho = await _usuarioService.AtualizarFotoAsync(conteudo);

        return Resposta(new { foto = caminho });
    }

    [HttpDelete("foto")]
    public async Task<ActionResult> RemoverFoto()
    {
        await _usuarioService.RemoverFotoAsync();
        return Resposta();
    }

    [HttpPost("esqueci-senha")]
    [AllowAnonymous]
    [EnableRateLimiting(ApiExtensions.LimiteDeAutenticacao)]
    public async Task<ActionResult> EsqueciSenha(EsqueciSenhaDTO dto)
    {
        await _usuarioService.SolicitarRecuperacaoDeSenhaAsync(dto);
        return Resposta();
    }
}
