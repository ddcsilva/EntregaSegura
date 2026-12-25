using System.ComponentModel.DataAnnotations;

namespace EntregaSegura.API.Configuracoes;

public class EmailOptions
{
    public const string Secao = "Email";

    [Required(ErrorMessage = "Configure Email:Servidor.")]
    public string Servidor { get; set; }

    [Range(1, 65535, ErrorMessage = "Email:Porta deve estar entre {1} e {2}.")]
    public int Porta { get; set; } = 587;

    [Required(ErrorMessage = "Configure Email:Usuario.")]
    public string Usuario { get; set; }

    [Required(ErrorMessage = "Configure Email:Senha.")]
    public string Senha { get; set; }

    [Required(ErrorMessage = "Configure Email:Remetente.")]
    [EmailAddress(ErrorMessage = "Email:Remetente não é um e-mail válido.")]
    public string Remetente { get; set; }
}
