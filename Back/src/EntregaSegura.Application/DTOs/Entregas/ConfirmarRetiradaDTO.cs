namespace EntregaSegura.Application.DTOs;

public class ConfirmarRetiradaDTO
{
    public int? DestinatarioId { get; set; }
    public int? AutorizacaoId { get; set; }
    public bool DocumentoConferido { get; set; }
    public string MotivoSemCodigo { get; set; }
    public string RetiradoPor { get; set; }
    public string CodigoRetirada { get; set; }
}
