using EntregaSegura.API.Autenticacao;
using EntregaSegura.API.Configuracoes;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace EntregaSegura.API.Extensions;

public static class AutenticacaoExtensions
{
    public static IServiceCollection AddAutenticacao(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddOptions<JwtOptions>()
            .Bind(configuration.GetSection(JwtOptions.Secao))
            .Validate(o => o.TemChaveValida(),
                $"Configure Jwt:Chave com pelo menos {JwtOptions.TamanhoMinimoDaChaveEmBytes} bytes, por user-secrets ou variável de ambiente.")
            .Validate(o => !string.IsNullOrWhiteSpace(o.Emissor) && !string.IsNullOrWhiteSpace(o.Audiencia),
                "Configure Jwt:Emissor e Jwt:Audiencia.")
            .Validate(o => o.ExpiracaoEmHoras is >= 1 and <= 24, "Jwt:ExpiracaoEmHoras deve estar entre 1 e 24.")
            .ValidateOnStart();

        services.AddScoped<UsuarioAtual>();
        services.AddScoped<IUsuarioAtual>(provedor => provedor.GetRequiredService<UsuarioAtual>());
        services.AddScoped<EventosDoToken>();
        services.AddScoped<IAuthorizationHandler, SenhaDefinitivaHandler>();
        services.AddSingleton<IGeradorDeToken, GeradorDeToken>();
        services.AddSingleton<IHashDeSenha, HashDeSenha>();

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer();
        services.AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme)
            .Configure<IOptions<JwtOptions>>(ConfigurarValidacaoDoToken);

        // Todo endpoint exige login e senha definitiva, a menos que declare o contrário
        var politicaPadrao = new AuthorizationPolicyBuilder(JwtBearerDefaults.AuthenticationScheme)
            .RequireAuthenticatedUser()
            .AddRequirements(new SenhaDefinitivaRequirement())
            .Build();

        services.AddAuthorizationBuilder()
            .SetDefaultPolicy(politicaPadrao)
            .SetFallbackPolicy(politicaPadrao);

        return services;
    }

    private static void ConfigurarValidacaoDoToken(JwtBearerOptions options, IOptions<JwtOptions> jwt)
    {
        options.EventsType = typeof(EventosDoToken);
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidIssuer = jwt.Value.Emissor,
            ValidAudience = jwt.Value.Audiencia,
            ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
            IssuerSigningKey = new SymmetricSecurityKey(jwt.Value.ObterBytesDaChave()),
            ValidateIssuerSigningKey = true,
            ClockSkew = TimeSpan.FromSeconds(30),
            NameClaimType = ClaimsDoToken.Nome,
            RoleClaimType = ClaimsDoToken.Perfil
        };
    }
}
