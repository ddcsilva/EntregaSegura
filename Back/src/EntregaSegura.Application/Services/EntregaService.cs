using System.Linq.Expressions;
using EntregaSegura.Domain.Models;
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
    private readonly EnvioDeAvisos _avisos;
    private readonly IUsuarioAtual _usuarioAtual;
    private readonly TimeProvider _relogio;

    public EntregaService(IEntregaRepository entregaRepository,
                          IMoradorRepository moradorRepository,
                          ITransportadoraRepository transportadoraRepository,
                          EnvioDeAvisos avisos,
                          IUsuarioAtual usuarioAtual,
                          TimeProvider relogio,
                          INotificadorErros notificadorErros) : base(notificadorErros)
    {
        _entregaRepository = entregaRepository;
        _moradorRepository = moradorRepository;
        _transportadoraRepository = transportadoraRepository;
        _avisos = avisos;
        _usuarioAtual = usuarioAtual;
        _relogio = relogio;
    }

    private Expression<Func<Entrega, bool>> Acesso(DateTime agora)
    {
        var morador = _usuarioAtual.MoradorId ?? 0;
        var local = _usuarioAtual.ObterFiltroDeCondominio();
        if (_usuarioAtual.Perfil != PerfilUsuario.Morador) return e => local == null || e.PortariaId == local;
        return e => e.MoradorId == morador || (e.Status != StatusEntrega.Retirada &&
            e.Autorizacoes.Any(a => a.MoradorId == morador && a.EncerradaEm == null && a.ExpiraEm > agora));
    }

    public Task<Dictionary<int, int>> VolumesAsync(CancellationToken token) =>
        _entregaRepository.VolumesAsync(Acesso(_relogio.GetUtcNow().UtcDateTime), token);

    public Task<ResumoEntregas> ResumirAsync(CancellationToken token)
    {
        var hoje = _relogio.ObterDataDeHoje();
        return _entregaRepository.ResumirAsync(Acesso(_relogio.GetUtcNow().UtcDateTime), hoje,
            hoje.InicioUtc(), _usuarioAtual.Perfil is PerfilUsuario.Administrador or PerfilUsuario.Sindico, token);
    }

    public async Task<PaginaEntregas<EntregaDTO>> PaginarAsync(ConsultaEntregas filtro, CancellationToken token)
    {
        var agora = _relogio.GetUtcNow().UtcDateTime;
        var pagina = await _entregaRepository.PaginarAsync(Acesso(agora), filtro,
            _usuarioAtual.Perfil == PerfilUsuario.Morador ? _usuarioAtual.MoradorId ?? 0 : null,
            _relogio.ObterDataDeHoje(), agora, token);
        return new(pagina.Itens.Select(e => Projetar(e, false)).Where(e => e != null).ToArray(),
            pagina.Total, pagina.Totais);
    }

    public async Task<IEnumerable<EntregaDTO>> ObterTodasAsync()
    {
        var entregas = await _entregaRepository.ObterTodasComDetalhesAsync(Acesso(_relogio.GetUtcNow().UtcDateTime));
        return entregas.Select(e => Projetar(e, false)).Where(d => d != null);
    }

    public async Task<EntregaDTO> ObterPorIdAsync(int id)
    {
        var entrega = await BuscarPermitidaAsync(id);
        return entrega == null ? null : Projetar(entrega, true);
    }

    private EntregaDTO Projetar(Entrega e, bool detalhe)
    {
        var morador = _usuarioAtual.Perfil == PerfilUsuario.Morador;
        var atrasada = !e.FoiRetirada && e.Portaria != null &&
            e.DataRecebimento <= e.Portaria.LimiteParaAtraso(_relogio.ObterDataDeHoje());
        var agora = _relogio.GetUtcNow().UtcDateTime;
        if (morador && e.MoradorId != _usuarioAtual.MoradorId)
        {
            var convite = e.Autorizacoes.FirstOrDefault(a => a.MoradorId == _usuarioAtual.MoradorId && a.Ativa(agora));
            if (convite == null || e.FoiRetirada) return null;
            return new EntregaDTO
            {
                Id = e.Id, Atrasada = atrasada, Autorizada = true, Validade = convite.ExpiraEm, CodigoRetirada = convite.Codigo,
                NomeCondominio = e.Portaria.Nome, Status = e.Status, DataRecebimento = e.DataRecebimento,
                Descricao = "Retirada autorizada", DiasParaAtraso = e.Portaria.DiasParaAtraso
            };
        }
        var dto = e.ParaDTO(morador, detalhe);
        dto.Atrasada = atrasada;
        dto.Autorizacoes = e.Autorizacoes.Where(a => a.Ativa(agora))
            .Select(a => new AutorizacaoDTO(a.Id, a.Nome, a.ExpiraEm, a.Enviada, a.MoradorId == null)).ToArray();
        return dto;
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
            notificacaoEnviada = salva != null && await _avisos.NotificarAsync(salva);
        }

        var resultado = await ObterPorIdAsync(entrega.Id);
        resultado.NotificacaoEnviada = notificacaoEnviada;

        return resultado;
    }

    public async Task<EntregaDTO> AtualizarAsync(int id, EntregaDTO dto)
    {
        var entrega = await BuscarNaoRetiradaAsync(id);

        if (entrega is null) return null;

        if (dto.MoradorId != entrega.MoradorId)
        {
            var novo = await _moradorRepository.ObterComDetalhesAsync(dto.MoradorId);
            if (novo == null || novo.Unidade.CondominioId != entrega.PortariaId)
            {
                Notificar("O morador especificado não existe nesta portaria.");
                return null;
            }
            entrega.CorrigirDestino(novo.Unidade, novo.Id, _usuarioAtual.Id, _relogio.GetUtcNow().UtcDateTime);
        }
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

        if (!await _avisos.NotificarAsync(entrega))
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

        var agora = _relogio.GetUtcNow().UtcDateTime;
        if (dados?.DestinatarioId is int destinatario && entrega.MoradorId != destinatario)
        {
            Notificar("O destinatário mudou. Confira a entrega novamente.", TipoErro.Conflito);
            return false;
        }
        var nome = entrega.Morador.Pessoa.Nome;
        var documento = dados?.DocumentoConferido == true;
        var motivo = dados?.MotivoSemCodigo?.Trim();
        if (!string.IsNullOrWhiteSpace(dados?.RetiradoPor))
        {
            Notificar("Selecione o destinatário ou uma autorização válida.");
            return false;
        }
        if (dados?.AutorizacaoId is int idConvite)
        {
            var convite = entrega.Autorizacoes.SingleOrDefault(a => a.Id == idConvite);
            if (convite == null || !convite.Ativa(agora) || !documento || convite.Codigo != dados.CodigoRetirada?.Trim())
            {
                Notificar("Confira a autorização, o código individual e o documento com foto.");
                return false;
            }
            nome = convite.Nome;
            motivo = null;
        }
        else if (string.IsNullOrWhiteSpace(dados?.CodigoRetirada))
        {
            if (!documento || string.IsNullOrWhiteSpace(motivo) || motivo.Length > 150)
            {
                Notificar("Sem código, confira o documento com foto e informe o motivo (até 150 caracteres).");
                return false;
            }
        }
        else if (!entrega.CodigoConferido(dados.CodigoRetirada))
        {
            Notificar("O código de retirada informado não confere.");
            return false;
        }
        else motivo = null;

        entrega.ConfirmarRetirada(agora, nome, _usuarioAtual.FuncionarioId, _usuarioAtual.Id,
            documento, motivo, dados.AutorizacaoId);
        await _entregaRepository.SalvarAlteracoesAsync();
        return true;
    }

    private async Task<Entrega> BuscarPermitidaAsync(int id, bool rastrearAlteracoes = false)
    {
        var entrega = await _entregaRepository.ObterComDetalhesAsync(id, rastrearAlteracoes);

        if (entrega is not null && PodeAcessar(entrega))
        {
            if (rastrearAlteracoes && entrega.PortariaId == null)
            {
                Notificar("Confirme a portaria durante a migração.", TipoErro.Conflito);
                return null;
            }
            if (!rastrearAlteracoes || !entrega.EnvioEmCurso(_relogio.GetUtcNow().UtcDateTime)) return entrega;
            Notificar("Um aviso está sendo enviado. Aguarde um instante e tente novamente.", TipoErro.Conflito);
            return null;
        }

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
        if (_usuarioAtual.Perfil != PerfilUsuario.Morador)
            return _usuarioAtual.EhAdministrador() || (entrega.PortariaId is int local && _usuarioAtual.PodeAcessarCondominio(local));
        return _usuarioAtual.MoradorId is int id && (id == entrega.MoradorId ||
            (!entrega.FoiRetirada && entrega.Autorizacoes.Any(a => a.MoradorId == id && a.Ativa(_relogio.GetUtcNow().UtcDateTime))));
    }

    private async Task<bool> ValidarAsync(Entrega entrega)
    {
        if (!ExecutarValidacao(new EntregaValidator(_relogio.ObterDataDeHoje()), entrega)) return false;

        if (!await _transportadoraRepository.ExisteAsync(t => t.Id == entrega.TransportadoraId))
        {
            Notificar("A transportadora especificada não existe.");
            return false;
        }

        if (entrega.PortariaId != null) return true;
        var morador = await _moradorRepository.ObterComDetalhesAsync(entrega.MoradorId);
        if (morador == null || morador.Unidade.CondominioId != _usuarioAtual.CondominioId)
        {
            Notificar("O morador especificado não existe.");
            return false;
        }

        entrega.FixarOrigem(morador.Unidade, morador.Unidade.Condominio.Nome);
        return true;
    }
}
