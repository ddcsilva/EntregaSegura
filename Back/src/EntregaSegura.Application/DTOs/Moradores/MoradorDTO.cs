namespace EntregaSegura.Application.DTOs;

public class MoradorDTO
{
    public int Id { get; set; }
    public int Ramal { get; set; }
    public int UnidadeId { get; set; }
    public PessoaDTO Pessoa { get; set; }

    // Somente leitura: o condomínio é o da unidade
    public int CondominioId { get; set; }
    public string NomeCondominio { get; set; }
    public string DescricaoUnidade { get; set; }

    /// <summary>Preenchido só no cadastro: indica se o e-mail com a senha provisória foi enviado.</summary>
    public bool? AcessoEnviado { get; set; }
}
