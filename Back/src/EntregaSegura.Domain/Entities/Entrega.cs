using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Domain.Entities;

public sealed class Entrega : EntityBase
{
    private Entrega() { }

    public Entrega(string descricao, DateOnly dataRecebimento, int transportadoraId, int moradorId, int funcionarioId)
    {
        Descricao = descricao.Aparar();
        DataRecebimento = dataRecebimento;
        TransportadoraId = transportadoraId;
        MoradorId = moradorId;
        FuncionarioId = funcionarioId;
        Status = StatusEntrega.Recebida;
    }

    public string Descricao { get; private set; }
    public DateOnly DataRecebimento { get; private set; }

    /// <summary>Instante da retirada, em UTC.</summary>
    public DateTime? DataRetirada { get; private set; }

    public StatusEntrega Status { get; private set; }
    public int TransportadoraId { get; private set; }
    public int MoradorId { get; private set; }

    /// <summary>Funcionário que recebeu a entrega. Não muda em edições posteriores.</summary>
    public int FuncionarioId { get; private set; }

    public bool FoiRetirada => Status == StatusEntrega.Retirada;

    /// <summary>Só pode ser excluída enquanto o morador ainda não foi avisado.</summary>
    public bool PodeSerRemovida => Status == StatusEntrega.Recebida;

    // Propriedades de Navegação
    public Transportadora Transportadora { get; private set; }
    public Morador Morador { get; private set; }
    public Funcionario Funcionario { get; private set; }

    public void Atualizar(string descricao, DateOnly dataRecebimento, int transportadoraId, int moradorId)
    {
        ExigirNaoRetirada();

        // O aviso já enviado foi para outra pessoa: o novo destinatário ainda precisa ser notificado
        if (MoradorId != moradorId)
            Status = StatusEntrega.Recebida;

        Descricao = descricao.Aparar();
        DataRecebimento = dataRecebimento;
        TransportadoraId = transportadoraId;
        MoradorId = moradorId;
    }

    public void MarcarComoNotificada()
    {
        ExigirNaoRetirada();
        Status = StatusEntrega.Notificada;
    }

    public void ConfirmarRetirada(DateTime instanteUtc)
    {
        ExigirNaoRetirada();
        DataRetirada = instanteUtc;
        Status = StatusEntrega.Retirada;
    }

    private void ExigirNaoRetirada()
    {
        if (FoiRetirada)
            throw new InvalidOperationException("Uma entrega já retirada não pode ser alterada.");
    }
}
