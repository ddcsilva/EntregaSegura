namespace EntregaSegura.Application.DTOs;

public class UnidadeDTO
{
    public int Id { get; set; }
    public int Bloco { get; set; }
    public int Andar { get; set; }
    public int Numero { get; set; }
    public int CondominioId { get; set; }

    // Somente leitura
    public string DescricaoUnidade { get; set; }
    public string NomeCondominio { get; set; }
    public int QuantidadeMoradores { get; set; }
}
