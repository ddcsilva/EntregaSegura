using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Helpers;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Application.Mappings;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Validations;

namespace EntregaSegura.Application.Services;

public class EntregaService : BaseService, IEntregaService
{
    private readonly IEntregaRepository _entregaRepository;
    private readonly IMoradorRepository _moradorRepository;
    private readonly ITransportadoraRepository _transportadoraRepository;
    private readonly IEmailService _emailService;
    private readonly IUsuarioAtual _usuarioAtual;
    private readonly TimeProvider _relogio;

    public EntregaService(IEntregaRepository entregaRepository,
                          IMoradorRepository moradorRepository,
                          ITransportadoraRepository transportadoraRepository,
                          IEmailService emailService,
                          IUsuarioAtual usuarioAtual,
                          TimeProvider relogio,
                          INotificadorErros notificadorErros) : base(notificadorErros)
    {
        _entregaRepository = entregaRepository;
        _moradorRepository = moradorRepository;
        _transportadoraRepository = transportadoraRepository;
        _emailService = emailService;
        _usuarioAtual = usuarioAtual;
        _relogio = relogio;
    }

    public async Task<IEnumerable<EntregaDTO>> ObterTodasAsync()
    {
        var ehMorador = _usuarioAtual.Perfil == PerfilUsuario.Morador;
        var entregas = ehMorador
            ? await ObterEntregasDaUnidadeAsync(_usuarioAtual.ObterFiltroDeUnidade())
            : await ObterEntregasDoCondominioAsync(_usuarioAtual.ObterFiltroDeCondominio());

        return entregas.Select(e => e.ParaDTO(incluirCodigoRetirada: ehMorador));
    }

    public async Task<EntregaDTO> ObterPorIdAsync(int id)
    {
        var entrega = await BuscarPermitidaAsync(id);
        return entrega?.ParaDTO(incluirCodigoRetirada: _usuarioAtual.Perfil == PerfilUsuario.Morador);
    }

    public async Task<EntregaDTO> AdicionarAsync(EntregaDTO dto)
    {
        if (_usuarioAtual.FuncionarioId is not { } funcionarioId)
        {
            Notificar("Somente funcionários do condomínio podem registrar entregas.", TipoErro.AcessoNegado);
            return null;
        }

        var entrega = new Entrega(dto.Descricao, dto.DataRecebimento ?? _relogio.ObterDataDeHoje(),
            dto.TransportadoraId, dto.MoradorId, funcionarioId, dto.Observacoes);

        if (!await ValidarAsync(entrega)) return null;

        _entregaRepository.Adicionar(entrega);
        await _entregaRepository.SalvarAlteracoesAsync();

        bool? notificacaoEnviada = null;

        if (dto.NotificarAoCriar)
        {
            var salva = await BuscarPermitidaAsync(entrega.Id, rastrearAlteracoes: true);
            notificacaoEnviada = await TentarNotificarAsync(salva);
        }

        var resultado = await ObterPorIdAsync(entrega.Id);
        resultado.NotificacaoEnviada = notificacaoEnviada;

        return resultado;
    }

    public async Task<EntregaDTO> AtualizarAsync(int id, EntregaDTO dto)
    {
        var entrega = await BuscarNaoRetiradaAsync(id);

        if (entrega is null) return null;

        entrega.Atualizar(dto.Descricao, dto.DataRecebimento ?? entrega.DataRecebimento,
            dto.TransportadoraId, dto.MoradorId, dto.Observacoes);

        if (!await ValidarAsync(entrega)) return null;

        await _entregaRepository.SalvarAlteracoesAsync();

        return await ObterPorIdAsync(id);
    }

    public async Task<bool> RemoverAsync(int id)
    {
        var entrega = await BuscarPermitidaAsync(id, rastrearAlteracoes: true);

        if (entrega is null) return false;

        if (!entrega.PodeSerRemovida)
        {
            Notificar("Não é possível remover a entrega pois já foi notificada ou retirada.", TipoErro.Conflito);
            return false;
        }

        _entregaRepository.Remover(entrega);
        await _entregaRepository.SalvarAlteracoesAsync();

        return true;
    }

    public async Task<bool> NotificarAsync(int id)
    {
        var entrega = await BuscarNaoRetiradaAsync(id);

        if (entrega is null) return false;

        if (!await TentarNotificarAsync(entrega))
        {
            Notificar("Não foi possível enviar o e-mail de notificação da entrega.", TipoErro.ServicoExterno);
            return false;
        }

        return true;
    }

    public async Task<bool> ConfirmarRetiradaAsync(int id, ConfirmarRetiradaDTO dados = null)
    {
        var entrega = await BuscarNaoRetiradaAsync(id);

        if (entrega is null) return false;

        if (!entrega.CodigoConferido(dados?.CodigoRetirada))
        {
            Notificar("O código de retirada informado não confere.");
            return false;
        }

        var retiradoPor = string.IsNullOrWhiteSpace(dados?.RetiradoPor)
            ? entrega.Morador.Pessoa.Nome
            : dados.RetiradoPor.Aparar();

        if (retiradoPor.Length > 100)
        {
            Notificar("O nome de quem retirou deve ter no máximo 100 caracteres.");
            return false;
        }

        entrega.ConfirmarRetirada(_relogio.GetUtcNow().UtcDateTime, retiradoPor, _usuarioAtual.FuncionarioId);
        await _entregaRepository.SalvarAlteracoesAsync();

        return true;
    }

    private async Task<bool> TentarNotificarAsync(Entrega entrega)
    {
        var (assunto, mensagem) = MensagensDeEmail.EntregaDisponivel(entrega);

        if (!await _emailService.EnviarEmailAsync(entrega.Morador.Pessoa.Email, assunto, mensagem))
            return false;

        entrega.MarcarComoNotificada(_relogio.GetUtcNow().UtcDateTime);
        await _entregaRepository.SalvarAlteracoesAsync();
        return true;
    }

    private Task<IReadOnlyList<Entrega>> ObterEntregasDaUnidadeAsync(int unidadeId)
    {
        return _entregaRepository.ObterTodasComDetalhesAsync(e => e.Morador.UnidadeId == unidadeId);
    }

    private Task<IReadOnlyList<Entrega>> ObterEntregasDoCondominioAsync(int? condominioId)
    {
        return _entregaRepository.ObterTodasComDetalhesAsync(e =>
            condominioId == null || e.Morador.Unidade.CondominioId == condominioId);
    }

    private async Task<Entrega> BuscarPermitidaAsync(int id, bool rastrearAlteracoes = false)
    {
        var entrega = await _entregaRepository.ObterComDetalhesAsync(id, rastrearAlteracoes);

        if (entrega is not null && PodeAcessar(entrega)) return entrega;

        Notificar("Entrega não encontrada.", TipoErro.NaoEncontrado);
        return null;
    }

    private async Task<Entrega> BuscarNaoRetiradaAsync(int id)
    {
        var entrega = await BuscarPermitidaAsync(id, rastrearAlteracoes: true);

        if (entrega is not { FoiRetirada: true }) return entrega;

        Notificar("Esta entrega já foi retirada e não pode mais ser alterada.", TipoErro.Conflito);
        return null;
    }

    private bool PodeAcessar(Entrega entrega)
    {
        return _usuarioAtual.Perfil == PerfilUsuario.Morador
            ? entrega.Morador.UnidadeId == _usuarioAtual.ObterFiltroDeUnidade()
            : _usuarioAtual.PodeAcessarCondominio(entrega.Morador.Unidade.CondominioId);
    }

    private async Task<bool> ValidarAsync(Entrega entrega)
    {
        if (!ExecutarValidacao(new EntregaValidator(_relogio.ObterDataDeHoje()), entrega)) return false;

        if (!await _transportadoraRepository.ExisteAsync(t => t.Id == entrega.TransportadoraId))
        {
            Notificar("A transportadora especificada não existe.");
            return false;
        }

        var condominioId = _usuarioAtual.ObterFiltroDeCondominio();

        if (!await _moradorRepository.ExisteAsync(m =>
                m.Id == entrega.MoradorId && (condominioId == null || m.Unidade.CondominioId == condominioId)))
        {
            Notificar("O morador especificado não existe.");
            return false;
        }

        return true;
    }
}
