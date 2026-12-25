using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Application.DTOs;

public class EntregaDTO
{
    public int Id { get; set; }
    public string Descricao { get; set; }

    /// <summary>Se não for informada em uma nova entrega, vale a data de hoje.</summary>
    public DateOnly? DataRecebimento { get; set; }

    public int TransportadoraId { get; set; }
    public int MoradorId { get; set; }

    // Somente leitura: valores enviados pelo cliente nestes campos são ignorados
    public DateTime? DataRetirada { get; set; }
    public StatusEntrega Status { get; set; }
    public string NomeTransportadora { get; set; }
    public string NomeMorador { get; set; }
    public string EmailMorador { get; set; }
    public string DescricaoUnidade { get; set; }
    public int FuncionarioId { get; set; }
    public string NomeFuncionario { get; set; }
}
