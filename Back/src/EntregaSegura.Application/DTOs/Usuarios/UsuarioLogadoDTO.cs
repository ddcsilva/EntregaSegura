using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Application.DTOs;

public class UsuarioLogadoDTO
{
    public string Nome { get; set; }
    public string Email { get; set; }
    public string Telefone { get; set; }
    public PerfilUsuario Perfil { get; set; }
    public string Foto { get; set; }
    public bool DeveTrocarSenha { get; set; }
    public int? CondominioId { get; set; }
    public string NomeCondominio { get; set; }
    public string DescricaoUnidade { get; set; }
    public int? Ramal { get; set; }
    public CargoFuncionario? Cargo { get; set; }
    public DateOnly? DataAdmissao { get; set; }
}
