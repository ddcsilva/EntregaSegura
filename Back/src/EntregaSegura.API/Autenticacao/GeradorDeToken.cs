using System.Security.Claims;
using EntregaSegura.API.Configuracoes;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Entities;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace EntregaSegura.API.Autenticacao;

public class GeradorDeToken : IGeradorDeToken
{
    private readonly JwtOptions _options;
    private readonly TimeProvider _relogio;

    public GeradorDeToken(IOptions<JwtOptions> options, TimeProvider relogio)
    {
        _options = options.Value;
        _relogio = relogio;
    }

    public string Gerar(Usuario usuario)
    {
        var agora = _relogio.GetUtcNow().UtcDateTime;

        var descricaoDoToken = new SecurityTokenDescriptor
        {
            Issuer = _options.Emissor,
            Audience = _options.Audiencia,
            IssuedAt = agora,
            NotBefore = agora,
            Expires = agora.AddHours(_options.ExpiracaoEmHoras),
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(_options.ObterBytesDaChave()), SecurityAlgorithms.HmacSha256),
            Subject = new ClaimsIdentity(
            [
                new Claim(ClaimsDoToken.UsuarioId, usuario.Id.ToString()),
                new Claim(ClaimsDoToken.Nome, usuario.Pessoa.Nome),
                new Claim(ClaimsDoToken.Email, usuario.Pessoa.Email),
                new Claim(ClaimsDoToken.Perfil, usuario.Perfil.ToString()),
                new Claim(ClaimsDoToken.SeloDeSeguranca, usuario.SeloDeSeguranca),
                new Claim(ClaimsDoToken.DeveTrocarSenha, usuario.DeveTrocarSenha ? "true" : "false", ClaimValueTypes.Boolean)
            ])
        };

        return new JsonWebTokenHandler().CreateToken(descricaoDoToken);
    }
}
