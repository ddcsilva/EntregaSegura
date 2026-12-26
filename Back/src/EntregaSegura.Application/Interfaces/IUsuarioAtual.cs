using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Application.Interfaces;

/// <summary>Usuário autenticado na requisição, com os vínculos lidos do banco e não do token.</summary>
public interface IUsuarioAtual
{
    int Id { get; }
    PerfilUsuario Perfil { get; }
    int? FuncionarioId { get; }
    int? CondominioId { get; }
    int? MoradorId => null;
    int? UnidadeId { get; }
}

public static class UsuarioAtualExtensions
{
    // Nenhum registro usa o Id 0: quem está sem vínculo não enxerga nada, em vez de enxergar tudo
    private const int SemVinculo = 0;

    public static bool EhAdministrador(this IUsuarioAtual usuario) => usuario.Perfil == PerfilUsuario.Administrador;

    /// <returns>Nulo para o administrador, que vê todos os condomínios.</returns>
    public static int? ObterFiltroDeCondominio(this IUsuarioAtual usuario) =>
        usuario.EhAdministrador() ? null : usuario.CondominioId ?? SemVinculo;

    public static int ObterFiltroDeUnidade(this IUsuarioAtual usuario) => usuario.UnidadeId ?? SemVinculo;

    public static bool PodeAcessarCondominio(this IUsuarioAtual usuario, int condominioId) =>
        usuario.EhAdministrador() || usuario.CondominioId == condominioId;
}
