using System.ComponentModel.DataAnnotations;
using EntregaSegura.Domain.Validations;

namespace EntregaSegura.Application.DTOs;

public class CredenciaisDTO
{
    [Required(ErrorMessage = "Informe o login.")]
    [StringLength(100, ErrorMessage = "O login deve ter no máximo {1} caracteres.")]
    public string Login { get; set; }

    [Required(ErrorMessage = "Informe a senha.")]
    [StringLength(SenhaValidator.TamanhoMaximo, ErrorMessage = "A senha deve ter no máximo {1} caracteres.")]
    public string Senha { get; set; }
}
