using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace EntregaSegura.API.Autenticacao;

/// <summary>PBKDF2 com HMAC-SHA512 e sal aleatório, na implementação do ASP.NET Core Identity.</summary>
public class HashDeSenha : IHashDeSenha
{
    private const int Iteracoes = 210_000;

    // O PasswordHasher não usa o usuário no cálculo
    private readonly PasswordHasher<Usuario> _hasher =
        new(Options.Create(new PasswordHasherOptions { IterationCount = Iteracoes }));

    public string Gerar(string senha)
    {
        return _hasher.HashPassword(null, senha);
    }

    public bool Verificar(string hash, string senha, out bool precisaAtualizar)
    {
        var resultado = _hasher.VerifyHashedPassword(null, hash, senha);

        precisaAtualizar = resultado == PasswordVerificationResult.SuccessRehashNeeded;
        return resultado != PasswordVerificationResult.Failed;
    }
}
