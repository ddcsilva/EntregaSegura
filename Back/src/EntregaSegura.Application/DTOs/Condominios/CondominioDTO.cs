namespace EntregaSegura.Application.DTOs;

public class CondominioDTO
{
    /// <summary>Total efetivamente cadastrado, disponível na listagem.</summary>
    public int? UnidadesCadastradas { get; set; }
    public int Id { get; set; }
    public string Nome { get; set; }
    public string Cnpj { get; set; }
    public string Telefone { get; set; }
    public string Email { get; set; }
    public string Logradouro { get; set; }
    public int Numero { get; set; }
    public string Cep { get; set; }
    public string Bairro { get; set; }
    public string Cidade { get; set; }
    public string Estado { get; set; }

    /// <summary>Unidades por andar.</summary>
    public int QuantidadeUnidades { get; set; }

    /// <summary>Andares por bloco.</summary>
    public int QuantidadeAndares { get; set; }

    public int DiasParaAtraso { get; set; } = 3;
    public int HorasParaLembrete { get; set; } = 72;
    public int QuantidadeBlocos { get; set; }
}
