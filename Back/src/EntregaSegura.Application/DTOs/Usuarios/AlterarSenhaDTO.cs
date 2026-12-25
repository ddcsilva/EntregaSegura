using System.ComponentModel.DataAnnotations;
using EntregaSegura.Domain.Validations;

namespace EntregaSegura.Application.DTOs;

public class AlterarSenhaDTO
{
    [Required(ErrorMessage = "Informe a senha atual.")]
    [StringLength(SenhaValidator.TamanhoMaximo, ErrorMessage = "A senha atual deve ter no máximo {1} caracteres.")]
    public string SenhaAtual { get; set; }

    [Required(ErrorMessage = "Informe a nova senha.")]
    public string NovaSenha { get; set; }
}
