using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Application.DTOs;

public class UsuarioLogadoDTO
{
    public string Nome { get; set; }
    public string Email { get; set; }
    public PerfilUsuario Perfil { get; set; }
    public string Foto { get; set; }
    public bool DeveTrocarSenha { get; set; }
}
