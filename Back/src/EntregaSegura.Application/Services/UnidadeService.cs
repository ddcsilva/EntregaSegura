using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Application.Mappings;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Validations;

namespace EntregaSegura.Application.Services;

public class UnidadeService : BaseService, IUnidadeService
{
    private readonly IUnidadeRepository _unidadeRepository;
    private readonly ICondominioRepository _condominioRepository;
    private readonly IMoradorRepository _moradorRepository;
    private readonly IEntregaRepository _entregas;
    private readonly IUsuarioAtual _usuarioAtual;

    public UnidadeService(IEntregaRepository entregas,
                          IUnidadeRepository unidadeRepository,
                          ICondominioRepository condominioRepository,
                          IMoradorRepository moradorRepository,
                          IUsuarioAtual usuarioAtual,
                          INotificadorErros notificador) : base(notificador)
    {
        _entregas = entregas;
        _unidadeRepository = unidadeRepository;
        _condominioRepository = condominioRepository;
        _moradorRepository = moradorRepository;
        _usuarioAtual = usuarioAtual;
    }

    public async Task<IEnumerable<UnidadeDTO>> ObterTodasAsync()
    {
        var unidades = await _unidadeRepository.ObterTodasComCondominioAsync(_usuarioAtual.ObterFiltroDeCondominio());
        return unidades.Select(u => u.ParaDTO());
    }

    public async Task<IEnumerable<UnidadeDTO>> ObterPorCondominioAsync(int condominioId)
    {
        if (!_usuarioAtual.PodeAcessarCondominio(condominioId)) return [];

        var unidades = await _unidadeRepository.ObterTodasComCondominioAsync(condominioId);
        return unidades.Select(u => u.ParaDTO());
    }

    public async Task<UnidadeDTO> ObterPorIdAsync(int id)
    {
        var unidade = await BuscarPermitidaAsync(id);
        return unidade?.ParaDTO();
    }

    public async Task<UnidadeDTO> AdicionarAsync(UnidadeDTO dto)
    {
        var unidade = new Unidade(dto.Numero, dto.Andar, dto.Bloco, dto.CondominioId);

        if (!await ValidarAsync(unidade)) return null;

        _unidadeRepository.Adicionar(unidade);
        await _unidadeRepository.SalvarAlteracoesAsync();

        return await ObterPorIdAsync(unidade.Id);
    }

    public async Task<bool> AdicionarEmMassaAsync(UnidadesEmMassaDTO dto)
    {
        var condominio = await BuscarCondominioPermitidoAsync(dto.CondominioId);

        if (condominio is null) return false;

        // A última unidade é a de maior posição: se ela cabe no condomínio, todas as anteriores cabem
        if (!condominio.Comporta(dto.QuantidadeBlocos, dto.QuantidadeAndaresPorBloco, dto.QuantidadeUnidadesPorAndar))
        {
            Notificar(MensagemForaDosLimites(condominio));
            return false;
        }

        if (await _unidadeRepository.ExisteAsync(u => u.CondominioId == condominio.Id))
        {
            Notificar("Este condomínio já possui unidades associadas. A operação não pode ser completada.", TipoErro.Conflito);
            return false;
        }

        var unidades =
            from bloco in Enumerable.Range(1, dto.QuantidadeBlocos)
            from andar in Enumerable.Range(1, dto.QuantidadeAndaresPorBloco)
            from numero in Enumerable.Range(1, dto.QuantidadeUnidadesPorAndar)
            select new Unidade(numero, andar, bloco, condominio.Id);

        _unidadeRepository.AdicionarVarios(unidades);
        await _unidadeRepository.SalvarAlteracoesAsync();

        return true;
    }

    public async Task<UnidadeDTO> AtualizarAsync(int id, UnidadeDTO dto)
    {
        var unidade = await BuscarPermitidaAsync(id, rastrearAlteracoes: true);

        if (unidade is null) return null;

        if (unidade.CondominioId != dto.CondominioId && await TemMoradoresAsync(id))
        {
            Notificar("Uma unidade com moradores não pode mudar de condomínio.", TipoErro.Conflito);
            return null;
        }

        if ((unidade.CondominioId != dto.CondominioId || unidade.Bloco != dto.Bloco) && await TemPendencias(id))
        {
            Notificar("Conclua as retiradas antes de mudar a unidade de bloco ou condomínio.", TipoErro.Conflito);
            return null;
        }

        unidade.Atualizar(dto.Numero, dto.Andar, dto.Bloco, dto.CondominioId);

        if (!await ValidarAsync(unidade)) return null;

        await _unidadeRepository.SalvarAlteracoesAsync();

        return await ObterPorIdAsync(id);
    }

    public async Task<bool> RemoverAsync(int id)
    {
        var unidade = await BuscarPermitidaAsync(id, rastrearAlteracoes: true);

        if (unidade is null) return false;

        if (await TemMoradoresAsync(id))
        {
            Notificar("Esta unidade não pode ser removida pois existem registros associados a ela.", TipoErro.Conflito);
            return false;
        }

        if (await TemPendencias(id))
        {
            Notificar("Ainda há encomendas pendentes nesta unidade.", TipoErro.Conflito);
            return false;
        }
        _unidadeRepository.Remover(unidade);
        await _unidadeRepository.SalvarAlteracoesAsync();

        return true;
    }

    private Task<bool> TemPendencias(int id) =>
        _entregas.ExisteAsync(e => e.UnidadeOrigemId == id && e.Status != StatusEntrega.Retirada);

    private async Task<Unidade> BuscarPermitidaAsync(int id, bool rastrearAlteracoes = false)
    {
        var unidade = await _unidadeRepository.ObterComCondominioAsync(id, rastrearAlteracoes);

        if (unidade is not null && _usuarioAtual.PodeAcessarCondominio(unidade.CondominioId)) return unidade;

        Notificar("Unidade não encontrada.", TipoErro.NaoEncontrado);
        return null;
    }

    private async Task<Condominio> BuscarCondominioPermitidoAsync(int condominioId)
    {
        var condominio = _usuarioAtual.PodeAcessarCondominio(condominioId)
            ? await _condominioRepository.BuscarPorIdAsync(condominioId)
            : null;

        if (condominio is null) Notificar("O condomínio especificado não existe.");

        return condominio;
    }

    private async Task<bool> ValidarAsync(Unidade unidade)
    {
        if (!ExecutarValidacao(new UnidadeValidator(), unidade)) return false;

        var condominio = await BuscarCondominioPermitidoAsync(unidade.CondominioId);

        if (condominio is null) return false;

        if (!condominio.Comporta(unidade.Bloco, unidade.Andar, unidade.Numero))
        {
            Notificar(MensagemForaDosLimites(condominio));
            return false;
        }

        if (await _unidadeRepository.ExisteAsync(u =>
                u.CondominioId == unidade.CondominioId
                && u.Bloco == unidade.Bloco
                && u.Andar == unidade.Andar
                && u.Numero == unidade.Numero
                && u.Id != unidade.Id))
        {
            Notificar("Já existe uma unidade com este número no mesmo andar neste bloco e condomínio.", TipoErro.Conflito);
            return false;
        }

        return true;
    }

    private Task<bool> TemMoradoresAsync(int unidadeId)
    {
        return _moradorRepository.ExisteAsync(m => m.UnidadeId == unidadeId);
    }

    private static string MensagemForaDosLimites(Condominio condominio)
    {
        return $"O condomínio comporta de 1 a {condominio.QuantidadeBlocos} blocos, " +
               $"de 1 a {condominio.QuantidadeAndares} andares por bloco e " +
               $"de 1 a {condominio.QuantidadeUnidades} unidades por andar.";
    }
}
