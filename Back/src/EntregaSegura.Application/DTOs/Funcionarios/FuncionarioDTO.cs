using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Application.DTOs;

public class FuncionarioDTO
{
    public int Id { get; set; }
    public DateOnly? DataAdmissao { get; set; }
    public DateOnly? DataDemissao { get; set; }
    public CargoFuncionario? Cargo { get; set; }
    public int CondominioId { get; set; }
    public PessoaDTO Pessoa { get; set; }

    // Somente leitura
    public string NomeCondominio { get; set; }

    /// <summary>Preenchido só no cadastro: indica se o e-mail com a senha provisória foi enviado.</summary>
    public bool? AcessoEnviado { get; set; }
}
