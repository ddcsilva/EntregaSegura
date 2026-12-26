using System.Security.Cryptography;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Domain.Entities;

public sealed class Entrega : EntityBase
{
    private readonly List<AvisoEntrega> _avisos = [];
    public IReadOnlyCollection<AvisoEntrega> Avisos => _avisos;
    public DateTime? InicioEnvio { get; private set; }
    public const int MinutosReserva = 6;

    public int? PortariaId { get; private set; }
    public Condominio Portaria { get; private set; }
    public string CondominioOrigem { get; private set; }
    public int? UnidadeOrigemId { get; private set; }
    public int? BlocoOrigem { get; private set; }
    public string EnderecoOrigem { get; private set; }
    public string ConferidoPor { get; private set; }
    public DateTime? ConferidoEm { get; private set; }
    public Guid Versao { get; private set; }
    public int? OperadorId { get; private set; }
    public bool? DocumentoConferido { get; private set; }
    public string MotivoSemCodigo { get; private set; }
    private readonly List<AutorizacaoRetirada> _autorizacoes = [];
    public IReadOnlyCollection<AutorizacaoRetirada> Autorizacoes => _autorizacoes;
    private readonly List<CorrecaoDestino> _correcoes = [];
    public IReadOnlyCollection<CorrecaoDestino> Correcoes => _correcoes;

    public void FixarOrigem(Unidade unidade, string nome)
    {
        if (PortariaId != null) throw new InvalidOperationException("Portaria já registrada.");
        PortariaId = unidade.CondominioId;
        CondominioOrigem = nome;
        DefinirEndereco(unidade);
    }

    private void DefinirEndereco(Unidade unidade)
    {
        UnidadeOrigemId = unidade.Id;
        BlocoOrigem = unidade.Bloco;
        EnderecoOrigem = unidade.Descricao;
    }

    public void ConferirGuarda(int portaria, string responsavel, DateTime agora)
    {
        ExigirNaoRetirada();
        if (PortariaId != null || string.IsNullOrWhiteSpace(responsavel))
            throw new InvalidOperationException("Conferência inválida.");
        PortariaId = portaria;
        ConferidoPor = responsavel;
        ConferidoEm = agora;
        if (string.IsNullOrWhiteSpace(CodigoRetirada)) CodigoRetirada = GerarCodigoRetirada();
    }

    public void CorrigirDestino(Unidade unidade, int novo, int operador, DateTime agora)
    {
        ExigirNaoRetirada();
        if (unidade.CondominioId != PortariaId) throw new InvalidOperationException("Outra portaria.");
        _correcoes.Add(new(MoradorId, novo, operador, agora));
        EncerrarAutorizacoes(agora, null);
        DefinirEndereco(unidade);
    }

    private string CodigoNovo()
    {
        string codigo;
        do codigo = GerarCodigoRetirada();
        while (codigo == CodigoRetirada || _autorizacoes.Any(a => a.Codigo == codigo));
        return codigo;
    }

    public AutorizacaoRetirada Autorizar(int? morador, string nome, string email, DateTime agora)
    {
        ExigirNaoRetirada();
        var convite = new AutorizacaoRetirada(MoradorId, morador, nome, email, CodigoNovo(), agora);
        _autorizacoes.Add(convite);
        Versao = Guid.NewGuid();
        return convite;
    }

    public void Revogar(AutorizacaoRetirada convite, DateTime agora)
    {
        ExigirNaoRetirada();
        convite.Encerrar(agora, false);
        Versao = Guid.NewGuid();
    }

    private void EncerrarAutorizacoes(DateTime agora, int? utilizada)
    {
        foreach (var a in _autorizacoes.Where(a => a.EncerradaEm == null))
            a.Encerrar(agora, a.Id == utilizada);
        Versao = Guid.NewGuid();
    }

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

    /// <summary>Código numérico de 6 dígitos enviado ao morador para conferência na retirada.</summary>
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
            CodigoRetirada = CodigoNovo();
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
        var aviso = IniciarAviso(instanteUtc, automatico: false);
        ConcluirAviso(aviso, true, instanteUtc);
    }

    public bool EnvioEmCurso(DateTime agoraUtc) => InicioEnvio > agoraUtc.AddMinutes(-MinutosReserva);

    public DateTime? PrevisaoLembrete(int horas)
    {
        if (horas <= 0 || Status != StatusEntrega.Notificada ||
            _avisos.Any(a => a.MoradorId == MoradorId && a.Tipo == TipoAviso.Lembrete))
            return null;

        return DataNotificacao?.AddHours(horas);
    }

    public AvisoEntrega IniciarAviso(DateTime agoraUtc, bool automatico)
    {
        ExigirNaoRetirada();
        if (EnvioEmCurso(agoraUtc))
            throw new InvalidOperationException("Já existe um envio em andamento.");

        var tipo = automatico ? TipoAviso.Lembrete :
            DataNotificacao.HasValue ? TipoAviso.Reenvio : TipoAviso.Inicial;
        var aviso = new AvisoEntrega(MoradorId, tipo, agoraUtc);
        InicioEnvio = agoraUtc;
        _avisos.Add(aviso);
        return aviso;
    }

    public void ConcluirAviso(AvisoEntrega aviso, bool enviado, DateTime instanteUtc)
    {
        ExigirNaoRetirada();
        if (InicioEnvio != aviso.Instante || aviso.Enviado.HasValue || !_avisos.Contains(aviso))
            throw new InvalidOperationException("Tentativa de aviso inválida.");

        aviso.Concluir(enviado);
        InicioEnvio = null;
        if (enviado)
        {
            DataNotificacao = instanteUtc;
            Status = StatusEntrega.Notificada;
        }
    }

    public void ConfirmarRetirada(DateTime instanteUtc, string retiradoPor = null, int? funcionarioRetiradaId = null,
        int? operador = null, bool? documento = null, string motivo = null, int? autorizacao = null)
    {
        ExigirNaoRetirada();
        EncerrarAutorizacoes(instanteUtc, autorizacao);
        OperadorId = operador;
        DocumentoConferido = documento;
        MotivoSemCodigo = motivo;
        DataRetirada = instanteUtc;
        RetiradoPor = string.IsNullOrWhiteSpace(retiradoPor) ? null : retiradoPor.Aparar();
        FuncionarioRetiradaId = funcionarioRetiradaId;
        Status = StatusEntrega.Retirada;
    }

    public bool CodigoConferido(string codigo)
    {
        return !string.IsNullOrWhiteSpace(codigo)
            && string.Equals(CodigoRetirada, codigo.Trim(), StringComparison.Ordinal);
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
