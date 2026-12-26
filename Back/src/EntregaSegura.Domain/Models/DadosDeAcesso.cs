using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Domain.Models;

/// <summary>Situação atual do usuário no banco, consultada a cada requisição autenticada.</summary>
public class DadosDeAcesso
{
    public int UsuarioId { get; init; }
    public PerfilUsuario Perfil { get; init; }
    public string SeloDeSeguranca { get; init; }
    public bool DeveTrocarSenha { get; init; }
    public int? FuncionarioId { get; init; }
    public DateOnly? DataDemissao { get; init; }
    public int? CondominioId { get; init; }
    public int? MoradorId { get; init; }
    public int? UnidadeId { get; init; }

    public bool EstaAtivo(DateOnly hoje)
    {
        return DataDemissao is null || DataDemissao > hoje;
    }
}
