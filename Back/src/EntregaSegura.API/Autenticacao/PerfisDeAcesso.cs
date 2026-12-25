using EntregaSegura.Domain.Enums;

namespace EntregaSegura.API.Autenticacao;

/// <summary>Combinações de perfis usadas em <c>[Authorize(Roles = ...)]</c>.</summary>
public static class PerfisDeAcesso
{
    public const string Administrador = nameof(PerfilUsuario.Administrador);
    public const string Gestao = Administrador + "," + nameof(PerfilUsuario.Sindico);
    public const string Equipe = Gestao + "," + nameof(PerfilUsuario.Funcionario);
}
