using EntregaSegura.API.Erros;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;

namespace EntregaSegura.API.Autenticacao;

/// <summary>
/// Confere no banco, a cada requisição, se o token ainda vale. Sem isso, um funcionário demitido
/// ou alguém que trocou a senha continuaria com acesso até o token expirar.
/// </summary>
public class EventosDoToken : JwtBearerEvents
{
    public const string CodigoSenhaProvisoria = "SENHA_PROVISORIA";

    private readonly IUsuarioRepository _usuarioRepository;
    private readonly UsuarioAtual _usuarioAtual;
    private readonly TimeProvider _relogio;

    public EventosDoToken(IUsuarioRepository usuarioRepository, UsuarioAtual usuarioAtual, TimeProvider relogio)
    {
        _usuarioRepository = usuarioRepository;
        _usuarioAtual = usuarioAtual;
        _relogio = relogio;
    }

    public override async Task TokenValidated(TokenValidatedContext context)
    {
        var selo = context.Principal?.FindFirst(ClaimsDoToken.SeloDeSeguranca)?.Value;

        var dados = int.TryParse(context.Principal?.FindFirst(ClaimsDoToken.UsuarioId)?.Value, out var usuarioId)
            ? await _usuarioRepository.ObterDadosDeAcessoAsync(usuarioId)
            : null;

        if (dados is null || dados.SeloDeSeguranca != selo || !dados.EstaAtivo(_relogio.ObterDataDeHoje()))
        {
            context.Fail("O acesso deste usuário foi alterado ou encerrado.");
            return;
        }

        _usuarioAtual.Definir(dados);
    }

    public override Task Challenge(JwtBearerChallengeContext context)
    {
        // Substitui a resposta padrão, que não tem corpo
        context.HandleResponse();

        return RespostaDeErro.EscreverAsync(context.Response, StatusCodes.Status401Unauthorized,
            new RespostaDeErro("Sua sessão expirou ou não é válida. Entre novamente."));
    }

    public override Task Forbidden(ForbiddenContext context)
    {
        var resposta = _usuarioAtual.DeveTrocarSenha
            ? new RespostaDeErro("Troque a senha provisória para continuar.") { Codigo = CodigoSenhaProvisoria }
            : new RespostaDeErro("Você não tem permissão para realizar esta operação.");

        return RespostaDeErro.EscreverAsync(context.Response, StatusCodes.Status403Forbidden, resposta);
    }
}
