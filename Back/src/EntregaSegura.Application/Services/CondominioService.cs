using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Application.Mappings;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Validations;

namespace EntregaSegura.Application.Services;

public class CondominioService : BaseService, ICondominioService
{
    private const string NaoEncontrado = "Condomínio não encontrado.";

    private readonly ICondominioRepository _condominioRepository;
    private readonly IUnidadeRepository _unidadeRepository;
    private readonly IFuncionarioRepository _funcionarioRepository;
    private readonly IUsuarioAtual _usuarioAtual;

    public CondominioService(ICondominioRepository condominioRepository,
                             IUnidadeRepository unidadeRepository,
                             IFuncionarioRepository funcionarioRepository,
                             IUsuarioAtual usuarioAtual,
                             INotificadorErros notificador) : base(notificador)
    {
        _condominioRepository = condominioRepository;
        _unidadeRepository = unidadeRepository;
        _funcionarioRepository = funcionarioRepository;
        _usuarioAtual = usuarioAtual;
    }

    public async Task<IEnumerable<CondominioDTO>> ObterTodosAsync()
    {
        var condominioId = _usuarioAtual.ObterFiltroDeCondominio();
        var condominios = await _condominioRepository.BuscarPorCondicaoAsync(c => condominioId == null || c.Id == condominioId);

        var totais = await _unidadeRepository.ContarPorCondominioAsync(condominioId);
        return condominios.Select(c =>
        {
            var dto = c.ParaDTO();
            dto.UnidadesCadastradas = totais.GetValueOrDefault(c.Id);
            return dto;
        });
    }

    public async Task<CondominioDTO> ObterPorIdAsync(int id)
    {
        var condominio = await BuscarPermitidoAsync(id);
        return condominio?.ParaDTO();
    }

    public async Task<CondominioDTO> AdicionarAsync(CondominioDTO dto)
    {
        var condominio = new Condominio(dto.Nome, dto.Cnpj, dto.Telefone, dto.Email,
            dto.QuantidadeBlocos, dto.QuantidadeUnidades, dto.QuantidadeAndares,
            dto.Logradouro, dto.Numero, dto.Cep, dto.Bairro, dto.Cidade, dto.Estado);

        condominio.ConfigurarPrazos(dto.DiasParaAtraso, dto.HorasParaLembrete);
        if (!await ValidarAsync(condominio)) return null;

        _condominioRepository.Adicionar(condominio);
        await _condominioRepository.SalvarAlteracoesAsync();

        return condominio.ParaDTO();
    }

    public async Task<CondominioDTO> AtualizarAsync(int id, CondominioDTO dto)
    {
        var condominio = await BuscarPermitidoAsync(id, rastrearAlteracoes: true);

        if (condominio is null) return null;

        condominio.Atualizar(dto.Nome, dto.Cnpj, dto.Telefone, dto.Email,
            dto.QuantidadeBlocos, dto.QuantidadeUnidades, dto.QuantidadeAndares,
            dto.Logradouro, dto.Numero, dto.Cep, dto.Bairro, dto.Cidade, dto.Estado);

        condominio.ConfigurarPrazos(dto.DiasParaAtraso, dto.HorasParaLembrete);
        if (!await ValidarAsync(condominio)) return null;

        if (await TemUnidadesForaDosLimitesAsync(condominio))
        {
            Notificar("Existem unidades cadastradas além das novas quantidades de blocos, andares ou unidades por andar.", TipoErro.Conflito);
            return null;
        }

        await _condominioRepository.SalvarAlteracoesAsync();

        return condominio.ParaDTO();
    }

    public async Task<bool> RemoverAsync(int id)
    {
        var condominio = await BuscarPermitidoAsync(id, rastrearAlteracoes: true);

        if (condominio is null) return false;

        if (await _unidadeRepository.ExisteAsync(u => u.CondominioId == id)
            || await _funcionarioRepository.ExisteAsync(f => f.CondominioId == id))
        {
            Notificar("Este condomínio não pode ser removido pois existem registros associados a ele.", TipoErro.Conflito);
            return false;
        }

        _condominioRepository.Remover(condominio);
        await _condominioRepository.SalvarAlteracoesAsync();

        return true;
    }

    private async Task<Condominio> BuscarPermitidoAsync(int id, bool rastrearAlteracoes = false)
    {
        var condominio = _usuarioAtual.PodeAcessarCondominio(id)
            ? await _condominioRepository.BuscarPorIdAsync(id, rastrearAlteracoes)
            : null;

        if (condominio is null) Notificar(NaoEncontrado, TipoErro.NaoEncontrado);

        return condominio;
    }

    private async Task<bool> ValidarAsync(Condominio condominio)
    {
        if (!ExecutarValidacao(new CondominioValidator(), condominio)) return false;

        if (await _condominioRepository.ExisteAsync(c => c.Cnpj == condominio.Cnpj && c.Id != condominio.Id))
        {
            Notificar("Já existe um condomínio com este CNPJ.", TipoErro.Conflito);
            return false;
        }

        if (await _condominioRepository.ExisteAsync(c => c.Nome == condominio.Nome && c.Id != condominio.Id))
        {
            Notificar("Já existe um condomínio com este nome.", TipoErro.Conflito);
            return false;
        }

        if (await _condominioRepository.ExisteAsync(c => c.Email == condominio.Email && c.Id != condominio.Id))
        {
            Notificar("Já existe um condomínio com este e-mail.", TipoErro.Conflito);
            return false;
        }

        return true;
    }

    private Task<bool> TemUnidadesForaDosLimitesAsync(Condominio condominio)
    {
        return _unidadeRepository.ExisteAsync(u =>
            u.CondominioId == condominio.Id
            && (u.Bloco > condominio.QuantidadeBlocos
                || u.Andar > condominio.QuantidadeAndares
                || u.Numero > condominio.QuantidadeUnidades));
    }
}
