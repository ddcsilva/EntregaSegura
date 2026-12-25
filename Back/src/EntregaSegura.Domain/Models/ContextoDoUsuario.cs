using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Domain.Models;

/// <summary>Dados do usuário logado com contexto de condomínio, unidade ou vínculo funcional.</summary>
public class ContextoDoUsuario
{
    public string Nome { get; init; }
    public string Email { get; init; }
    public string Telefone { get; init; }
    public PerfilUsuario Perfil { get; init; }
    public string Foto { get; init; }
    public bool DeveTrocarSenha { get; init; }
    public int? CondominioId { get; init; }
    public string NomeCondominio { get; init; }
    public string DescricaoUnidade { get; init; }
    public int? Ramal { get; init; }
    public CargoFuncionario? Cargo { get; init; }
    public DateOnly? DataAdmissao { get; init; }
}
