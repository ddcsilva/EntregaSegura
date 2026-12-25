using System.Security.Cryptography;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Domain.Entities;

public sealed class Entrega : EntityBase
{
    private Entrega() { }

    public Entrega(
        string descricao,
        DateOnly dataRecebimento,
        int transportadoraId,
        int moradorId,
        int funcionarioId,
        string observacoes = null)
    {
        Descricao = descricao.Aparar();
        DataRecebimento = dataRecebimento;
        TransportadoraId = transportadoraId;
        MoradorId = moradorId;
        FuncionarioId = funcionarioId;
        Observacoes = string.IsNullOrWhiteSpace(observacoes) ? null : observacoes.Aparar();
        CodigoRetirada = GerarCodigoRetirada();
        Status = StatusEntrega.Recebida;
    }

    public string Descricao { get; private set; }
    public DateOnly DataRecebimento { get; private set; }

    /// <summary>Instante da última notificação enviada ao morador, em UTC.</summary>
    public DateTime? DataNotificacao { get; private set; }

    /// <summary>Instante da retirada, em UTC.</summary>
    public DateTime? DataRetirada { get; private set; }

    public string Observacoes { get; private set; }

    /// <summary>Código numérico de 6 dígitos enviado ao morador para conferência opcional na retirada.</summary>
    public string CodigoRetirada { get; private set; }

    /// <summary>Nome de quem retirou a encomenda na portaria.</summary>
    public string RetiradoPor { get; private set; }

    public StatusEntrega Status { get; private set; }
    public int TransportadoraId { get; private set; }
    public int MoradorId { get; private set; }

    /// <summary>Funcionário que recebeu a entrega. Não muda em edições posteriores.</summary>
    public int FuncionarioId { get; private set; }

    /// <summary>Funcionário que entregou a encomenda na retirada.</summary>
    public int? FuncionarioRetiradaId { get; private set; }

    public bool FoiRetirada => Status == StatusEntrega.Retirada;

    /// <summary>Só pode ser excluída enquanto o morador ainda não foi avisado.</summary>
    public bool PodeSerRemovida => Status == StatusEntrega.Recebida;

    // Propriedades de Navegação
    public Transportadora Transportadora { get; private set; }
    public Morador Morador { get; private set; }
    public Funcionario Funcionario { get; private set; }
    public Funcionario FuncionarioRetirada { get; private set; }

    public void Atualizar(
        string descricao,
        DateOnly dataRecebimento,
        int transportadoraId,
        int moradorId,
        string observacoes = null)
    {
        ExigirNaoRetirada();

        // O aviso já enviado foi para outra pessoa: o novo destinatário ainda precisa ser notificado com um novo código
        if (MoradorId != moradorId)
        {
            Status = StatusEntrega.Recebida;
            DataNotificacao = null;
            CodigoRetirada = GerarCodigoRetirada();
        }

        Descricao = descricao.Aparar();
        DataRecebimento = dataRecebimento;
        TransportadoraId = transportadoraId;
        MoradorId = moradorId;
        Observacoes = string.IsNullOrWhiteSpace(observacoes) ? null : observacoes.Aparar();
    }

    public void MarcarComoNotificada(DateTime instanteUtc)
    {
        ExigirNaoRetirada();
        DataNotificacao = instanteUtc;
        Status = StatusEntrega.Notificada;
    }

    public void ConfirmarRetirada(DateTime instanteUtc, string retiradoPor = null, int? funcionarioRetiradaId = null)
    {
        ExigirNaoRetirada();
        DataRetirada = instanteUtc;
        RetiradoPor = string.IsNullOrWhiteSpace(retiradoPor) ? null : retiradoPor.Aparar();
        FuncionarioRetiradaId = funcionarioRetiradaId;
        Status = StatusEntrega.Retirada;
    }

    public bool CodigoConferido(string codigo)
    {
        return string.IsNullOrWhiteSpace(codigo)
            || string.Equals(CodigoRetirada, codigo.Trim(), StringComparison.Ordinal);
    }

    private void ExigirNaoRetirada()
    {
        if (FoiRetirada)
            throw new InvalidOperationException("Uma entrega já retirada não pode ser alterada.");
    }

    private static string GerarCodigoRetirada()
    {
        return RandomNumberGenerator.GetInt32(0, 1_000_000).ToString("D6");
    }
}
