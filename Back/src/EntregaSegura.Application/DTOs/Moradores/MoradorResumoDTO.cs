namespace EntregaSegura.Application.DTOs;

/// <summary>O mínimo para escolher o destinatário de uma entrega, sem CPF, telefone ou e-mail.</summary>
public class MoradorResumoDTO
{
    public int Id { get; set; }
    public string Nome { get; set; }
    public string DescricaoUnidade { get; set; }
}
