namespace EntregaSegura.API.Autenticacao;

/// <summary>Nomes lidos também pelo front-end.</summary>
public static class ClaimsDoToken
{
    public const string UsuarioId = "sub";
    public const string Nome = "Nome";
    public const string Email = "Email";
    public const string Perfil = "Perfil";
    public const string SeloDeSeguranca = "Selo";
    public const string DeveTrocarSenha = "DeveTrocarSenha";
}
