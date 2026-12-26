using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Application.Mappings;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Validations;

namespace EntregaSegura.Application.Services;

public class MoradorService : BaseService, IMoradorService
{
    private readonly IMoradorRepository _moradorRepository;
    private readonly IUnidadeRepository _unidadeRepository;
    private readonly IEntregaRepository _entregaRepository;
    private readonly IContaDeAcessoService _contaDeAcesso;
    private readonly IArmazenamentoDeFotos _armazenamentoDeFotos;
    private readonly IUsuarioAtual _usuarioAtual;

    public MoradorService(IMoradorRepository moradorRepository,
                          IUnidadeRepository unidadeRepository,
                          IEntregaRepository entregaRepository,
                          IContaDeAcessoService contaDeAcesso,
                          IArmazenamentoDeFotos armazenamentoDeFotos,
                          IUsuarioAtual usuarioAtual,
                          INotificadorErros notificadorErros) : base(notificadorErros)
    {
        _moradorRepository = moradorRepository;
        _unidadeRepository = unidadeRepository;
        _entregaRepository = entregaRepository;
        _contaDeAcesso = contaDeAcesso;
        _armazenamentoDeFotos = armazenamentoDeFotos;
        _usuarioAtual = usuarioAtual;
    }

    public async Task<IEnumerable<MoradorDTO>> ObterTodosAsync()
    {
        var moradores = await _moradorRepository.ObterTodosComDetalhesAsync(_usuarioAtual.ObterFiltroDeCondominio());
        return moradores.Select(m => m.ParaDTO());
    }

    public async Task<IEnumerable<MoradorResumoDTO>> ObterResumoAsync(int? condominioId = null)
    {
        if (condominioId is int local && !_usuarioAtual.PodeAcessarCondominio(local)) return [];

        var moradores = await _moradorRepository.ObterTodosComDetalhesAsync(condominioId ?? _usuarioAtual.ObterFiltroDeCondominio());
        return moradores.Select(m => m.ParaResumoDTO());
    }

    public async Task<MoradorDTO> ObterPorIdAsync(int id)
    {
        var morador = await BuscarPermitidoAsync(id);
        return morador?.ParaDTO();
    }

    public async Task<MoradorDTO> AdicionarAsync(MoradorDTO dto)
    {
        var pessoa = new Pessoa(dto.Pessoa?.Nome, dto.Pessoa?.Cpf, dto.Pessoa?.Telefone, dto.Pessoa?.Email);
        var morador = new Morador(dto.Ramal, dto.UnidadeId, pessoa);

        if (!await ValidarAsync(morador)) return null;

        _moradorRepository.Adicionar(morador);
        var senhaProvisoria = _contaDeAcesso.CriarUsuario(pessoa, PerfilUsuario.Morador);
        await _moradorRepository.SalvarAlteracoesAsync();

        // O cadastro já está salvo: uma falha no e-mail vira aviso, não erro
        var acessoEnviado = await _contaDeAcesso.EnviarDadosDeAcessoAsync(pessoa, senhaProvisoria);

        var criado = await ObterPorIdAsync(morador.Id);
        criado.AcessoEnviado = acessoEnviado;

        return criado;
    }

    public async Task<MoradorDTO> AtualizarAsync(int id, MoradorDTO dto)
    {
        var morador = await BuscarPermitidoAsync(id, rastrearAlteracoes: true);

        if (morador is null) return null;

        morador.Atualizar(dto.Ramal, dto.UnidadeId);
        morador.Pessoa.Atualizar(dto.Pessoa?.Nome, dto.Pessoa?.Cpf, dto.Pessoa?.Telefone, dto.Pessoa?.Email);

        if (!await ValidarAsync(morador)) return null;

        await _contaDeAcesso.AtualizarUsuarioAsync(morador.Pessoa, PerfilUsuario.Morador);
        await _moradorRepository.SalvarAlteracoesAsync();

        return await ObterPorIdAsync(id);
    }

    public async Task<bool> RemoverAsync(int id)
    {
        var morador = await BuscarPermitidoAsync(id, rastrearAlteracoes: true);

        if (morador is null) return false;

        if (await _entregaRepository.ExisteAsync(e => e.MoradorId == id))
        {
            Notificar("Este morador não pode ser removido pois existem registros associados a ele.", TipoErro.Conflito);
            return false;
        }

        _moradorRepository.Remover(morador);
        var foto = await _contaDeAcesso.RemoverPessoaEUsuarioAsync(morador.Pessoa);
        await _moradorRepository.SalvarAlteracoesAsync();

        _armazenamentoDeFotos.Remover(foto);

        return true;
    }

    public async Task<bool> ReenviarAcessoAsync(int id)
    {
        var morador = await BuscarPermitidoAsync(id, rastrearAlteracoes: true);

        if (morador is null) return false;

        var senhaProvisoria = await _contaDeAcesso.RedefinirSenhaAsync(morador.Pessoa);

        if (senhaProvisoria is null) return false;

        // Envia antes de salvar: se o e-mail falhar, a senha atual continua valendo
        if (!await _contaDeAcesso.EnviarDadosDeAcessoAsync(morador.Pessoa, senhaProvisoria))
        {
            Notificar("Não foi possível enviar o e-mail com os dados de acesso. A senha não foi alterada.", TipoErro.ServicoExterno);
            return false;
        }

        await _moradorRepository.SalvarAlteracoesAsync();

        return true;
    }

    private async Task<Morador> BuscarPermitidoAsync(int id, bool rastrearAlteracoes = false)
    {
        var morador = await _moradorRepository.ObterComDetalhesAsync(id, rastrearAlteracoes);

        if (morador is not null && _usuarioAtual.PodeAcessarCondominio(morador.Unidade.CondominioId)) return morador;

        Notificar("Morador não encontrado.", TipoErro.NaoEncontrado);
        return null;
    }

    private async Task<bool> ValidarAsync(Morador morador)
    {
        var moradorValido = ExecutarValidacao(new MoradorValidator(), morador);
        var pessoaValida = await _contaDeAcesso.ValidarPessoaAsync(morador.Pessoa);

        if (!moradorValido || !pessoaValida) return false;

        var unidade = await _unidadeRepository.BuscarPorIdAsync(morador.UnidadeId);

        if (unidade is not null && _usuarioAtual.PodeAcessarCondominio(unidade.CondominioId)) return true;

        Notificar("A unidade especificada não existe.");
        return false;
    }
}
