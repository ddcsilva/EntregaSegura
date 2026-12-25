using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Application.Mappings;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Validations;

namespace EntregaSegura.Application.Services;

/// <summary>Usado somente pelo administrador, por isso não há restrição por condomínio.</summary>
public class FuncionarioService : BaseService, IFuncionarioService
{
    private readonly IFuncionarioRepository _funcionarioRepository;
    private readonly ICondominioRepository _condominioRepository;
    private readonly IEntregaRepository _entregaRepository;
    private readonly IContaDeAcessoService _contaDeAcesso;
    private readonly IArmazenamentoDeFotos _armazenamentoDeFotos;
    private readonly TimeProvider _relogio;

    public FuncionarioService(IFuncionarioRepository funcionarioRepository,
                              ICondominioRepository condominioRepository,
                              IEntregaRepository entregaRepository,
                              IContaDeAcessoService contaDeAcesso,
                              IArmazenamentoDeFotos armazenamentoDeFotos,
                              TimeProvider relogio,
                              INotificadorErros notificadorErros) : base(notificadorErros)
    {
        _funcionarioRepository = funcionarioRepository;
        _condominioRepository = condominioRepository;
        _entregaRepository = entregaRepository;
        _contaDeAcesso = contaDeAcesso;
        _armazenamentoDeFotos = armazenamentoDeFotos;
        _relogio = relogio;
    }

    public async Task<IEnumerable<FuncionarioDTO>> ObterTodosAsync()
    {
        var funcionarios = await _funcionarioRepository.ObterTodosComDetalhesAsync();
        return funcionarios.Select(f => f.ParaDTO());
    }

    public async Task<FuncionarioDTO> ObterPorIdAsync(int id)
    {
        var funcionario = await BuscarAsync(id);
        return funcionario?.ParaDTO();
    }

    public async Task<FuncionarioDTO> AdicionarAsync(FuncionarioDTO dto)
    {
        var pessoa = new Pessoa(dto.Pessoa?.Nome, dto.Pessoa?.Cpf, dto.Pessoa?.Telefone, dto.Pessoa?.Email);
        var funcionario = new Funcionario(dto.Cargo.GetValueOrDefault(), dto.DataAdmissao.GetValueOrDefault(),
            dto.DataDemissao, dto.CondominioId, pessoa);

        if (!await ValidarAsync(funcionario)) return null;

        _funcionarioRepository.Adicionar(funcionario);
        var senhaProvisoria = _contaDeAcesso.CriarUsuario(pessoa, funcionario.PerfilDeAcesso);
        await _funcionarioRepository.SalvarAlteracoesAsync();

        // O cadastro já está salvo: uma falha no e-mail vira aviso, não erro
        var acessoEnviado = await _contaDeAcesso.EnviarDadosDeAcessoAsync(pessoa, senhaProvisoria);

        var criado = await ObterPorIdAsync(funcionario.Id);
        criado.AcessoEnviado = acessoEnviado;

        return criado;
    }

    public async Task<FuncionarioDTO> AtualizarAsync(int id, FuncionarioDTO dto)
    {
        var funcionario = await BuscarAsync(id, rastrearAlteracoes: true);

        if (funcionario is null) return null;

        funcionario.Atualizar(dto.Cargo.GetValueOrDefault(), dto.DataAdmissao.GetValueOrDefault(), dto.DataDemissao, dto.CondominioId);
        funcionario.Pessoa.Atualizar(dto.Pessoa?.Nome, dto.Pessoa?.Cpf, dto.Pessoa?.Telefone, dto.Pessoa?.Email);

        if (!await ValidarAsync(funcionario)) return null;

        await _contaDeAcesso.AtualizarUsuarioAsync(funcionario.Pessoa, funcionario.PerfilDeAcesso);
        await _funcionarioRepository.SalvarAlteracoesAsync();

        return await ObterPorIdAsync(id);
    }

    public async Task<bool> RemoverAsync(int id)
    {
        var funcionario = await BuscarAsync(id, rastrearAlteracoes: true);

        if (funcionario is null) return false;

        if (await _entregaRepository.ExisteAsync(e => e.FuncionarioId == id))
        {
            Notificar("Este funcionário não pode ser removido pois existem entregas registradas por ele. " +
                      "Para encerrar o acesso, informe a data de demissão.", TipoErro.Conflito);
            return false;
        }

        _funcionarioRepository.Remover(funcionario);
        var foto = await _contaDeAcesso.RemoverPessoaEUsuarioAsync(funcionario.Pessoa);
        await _funcionarioRepository.SalvarAlteracoesAsync();

        _armazenamentoDeFotos.Remover(foto);

        return true;
    }

    public async Task<bool> ReenviarAcessoAsync(int id)
    {
        var funcionario = await BuscarAsync(id, rastrearAlteracoes: true);

        if (funcionario is null) return false;

        var senhaProvisoria = await _contaDeAcesso.RedefinirSenhaAsync(funcionario.Pessoa);

        if (senhaProvisoria is null) return false;

        // Envia antes de salvar: se o e-mail falhar, a senha atual continua valendo
        if (!await _contaDeAcesso.EnviarDadosDeAcessoAsync(funcionario.Pessoa, senhaProvisoria))
        {
            Notificar("Não foi possível enviar o e-mail com os dados de acesso. A senha não foi alterada.", TipoErro.ServicoExterno);
            return false;
        }

        await _funcionarioRepository.SalvarAlteracoesAsync();

        return true;
    }

    private async Task<Funcionario> BuscarAsync(int id, bool rastrearAlteracoes = false)
    {
        var funcionario = await _funcionarioRepository.ObterComDetalhesAsync(id, rastrearAlteracoes);

        if (funcionario is null) Notificar("Funcionário não encontrado.", TipoErro.NaoEncontrado);

        return funcionario;
    }

    private async Task<bool> ValidarAsync(Funcionario funcionario)
    {
        var funcionarioValido = ExecutarValidacao(new FuncionarioValidator(_relogio.ObterDataDeHoje()), funcionario);
        var pessoaValida = await _contaDeAcesso.ValidarPessoaAsync(funcionario.Pessoa);

        if (!funcionarioValido || !pessoaValida) return false;

        if (await _condominioRepository.ExisteAsync(c => c.Id == funcionario.CondominioId)) return true;

        Notificar("O condomínio especificado não existe.");
        return false;
    }
}
