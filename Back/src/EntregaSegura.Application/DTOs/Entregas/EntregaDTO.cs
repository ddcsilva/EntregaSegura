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
    public string Observacoes { get; set; }

    /// <summary>Se verdadeiro ao cadastrar, tenta notificar o morador imediatamente por e-mail.</summary>
    public bool NotificarAoCriar { get; set; }

    // Somente leitura: valores enviados pelo cliente nestes campos são ignorados
    public DateTime DataHoraRegistro { get; set; }
    public DateTime? DataNotificacao { get; set; }
    public DateTime? DataRetirada { get; set; }
    public StatusEntrega Status { get; set; }
    public int CondominioId { get; set; }
    public string NomeCondominio { get; set; }
    public string NomeTransportadora { get; set; }
    public string NomeMorador { get; set; }
    public string EmailMorador { get; set; }
    public string DescricaoUnidade { get; set; }
    public int FuncionarioId { get; set; }
    public string NomeFuncionario { get; set; }
    public string CodigoRetirada { get; set; }
    public string RetiradoPor { get; set; }
    public int? FuncionarioRetiradaId { get; set; }
    public string NomeFuncionarioRetirada { get; set; }
    public bool? NotificacaoEnviada { get; set; }
}
