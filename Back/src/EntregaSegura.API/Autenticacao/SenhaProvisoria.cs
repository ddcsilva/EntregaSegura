using Microsoft.AspNetCore.Authorization;

namespace EntregaSegura.API.Autenticacao;

/// <summary>Libera o endpoint para quem ainda não trocou a senha provisória.</summary>
[AttributeUsage(AttributeTargets.Method)]
public sealed class PermiteSenhaProvisoriaAttribute : Attribute;

public sealed class SenhaDefinitivaRequirement : IAuthorizationRequirement;

public sealed class SenhaDefinitivaHandler : AuthorizationHandler<SenhaDefinitivaRequirement>
{
    private readonly UsuarioAtual _usuarioAtual;

    public SenhaDefinitivaHandler(UsuarioAtual usuarioAtual)
    {
        _usuarioAtual = usuarioAtual;
    }

    protected override Task HandleRequirementAsync(AuthorizationHandlerContext context, SenhaDefinitivaRequirement requirement)
    {
        if (context.User.Identity is not { IsAuthenticated: true }) return Task.CompletedTask;

        var endpoint = (context.Resource as HttpContext)?.GetEndpoint();
        var endpointLiberado = endpoint?.Metadata.GetMetadata<PermiteSenhaProvisoriaAttribute>() is not null;

        if (endpointLiberado || !_usuarioAtual.DeveTrocarSenha) context.Succeed(requirement);

        return Task.CompletedTask;
    }
}
