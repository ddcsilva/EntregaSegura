using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Application.DTOs;

public record AvisoEntregaDTO(TipoAviso Tipo, DateTime Instante, bool? Enviado);

public record AutorizacaoDTO(int Id, string Nome, DateTime ExpiraEm, bool Enviada, bool Externa);
public class EntregaDTO
{
    public int? UnidadeOrigemId { get; set; }
    public int? BlocoOrigem { get; set; }
    public string CondominioOrigem { get; set; }
    public bool Atrasada { get; set; }
    public bool Autorizada { get; set; }
    public DateTime? Validade { get; set; }
    public AutorizacaoDTO[] Autorizacoes { get; set; } = [];
    public bool? DocumentoConferido { get; set; }
    public string MotivoSemCodigo { get; set; }
    public DateTime[] Correcoes { get; set; }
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
    public int DiasParaAtraso { get; set; }
    public DateTime? PrevisaoLembrete { get; set; }
    public AvisoEntregaDTO UltimoAviso { get; set; }
    public AvisoEntregaDTO[] HistoricoAvisos { get; set; }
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
