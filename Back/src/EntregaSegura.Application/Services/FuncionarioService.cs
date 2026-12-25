using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Application.Mappings;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Validations;

namespace EntregaSegura.Application.Services;

/// <summary>Administradores gerenciam todos os funcionários; síndicos gerenciam porteiros e zeladores do próprio condomínio.</summary>
public class FuncionarioService : BaseService, IFuncionarioService
{
    private readonly IFuncionarioRepository _funcionarioRepository;
    private readonly ICondominioRepository _condominioRepository;
    private readonly IEntregaRepository _entregaRepository;
    private readonly IContaDeAcessoService _contaDeAcesso;
    private readonly IArmazenamentoDeFotos _armazenamentoDeFotos;
    private readonly IUsuarioAtual _usuarioAtual;
    private readonly TimeProvider _relogio;

    public FuncionarioService(IFuncionarioRepository funcionarioRepository,
                              ICondominioRepository condominioRepository,
                              IEntregaRepository entregaRepository,
                              IContaDeAcessoService contaDeAcesso,
                              IArmazenamentoDeFotos armazenamentoDeFotos,
                              IUsuarioAtual usuarioAtual,
                              TimeProvider relogio,
                              INotificadorErros notificadorErros) : base(notificadorErros)
    {
        _funcionarioRepository = funcionarioRepository;
        _condominioRepository = condominioRepository;
        _entregaRepository = entregaRepository;
        _contaDeAcesso = contaDeAcesso;
        _armazenamentoDeFotos = armazenamentoDeFotos;
        _usuarioAtual = usuarioAtual;
        _relogio = relogio;
    }

    public async Task<IEnumerable<FuncionarioDTO>> ObterTodosAsync()
    {
        var funcionarios = await _funcionarioRepository.ObterTodosComDetalhesAsync(_usuarioAtual.ObterFiltroDeCondominio());
        return funcionarios.Select(f => f.ParaDTO());
    }

    public async Task<FuncionarioDTO> ObterPorIdAsync(int id)
    {
        var funcionario = await BuscarAsync(id);
        return funcionario?.ParaDTO();
    }

    public async Task<FuncionarioDTO> AdicionarAsync(FuncionarioDTO dto)
    {
        var cargo = dto.Cargo.GetValueOrDefault();

        if (!PodeGerenciarCargo(cargo, dto.CondominioId)) return null;

        var pessoa = new Pessoa(dto.Pessoa?.Nome, dto.Pessoa?.Cpf, dto.Pessoa?.Telefone, dto.Pessoa?.Email);
        var funcionario = new Funcionario(cargo, dto.DataAdmissao.GetValueOrDefault(),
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

        if (!PodeAlterarFuncionarioExistente(funcionario)) return null;

        var novoCargo = dto.Cargo.GetValueOrDefault();
        if (!PodeGerenciarCargo(novoCargo, dto.CondominioId)) return null;

        funcionario.Atualizar(novoCargo, dto.DataAdmissao.GetValueOrDefault(), dto.DataDemissao, dto.CondominioId);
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

        if (!PodeAlterarFuncionarioExistente(funcionario)) return false;

        if (await _entregaRepository.ExisteAsync(e => e.FuncionarioId == id || e.FuncionarioRetiradaId == id))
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

        if (!PodeAlterarFuncionarioExistente(funcionario)) return false;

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

        if (funcionario is not null && _usuarioAtual.PodeAcessarCondominio(funcionario.CondominioId))
            return funcionario;

        Notificar("Funcionário não encontrado.", TipoErro.NaoEncontrado);
        return null;
    }

    private bool PodeAlterarFuncionarioExistente(Funcionario funcionario)
    {
        if (_usuarioAtual.Perfil == PerfilUsuario.Sindico && funcionario.Cargo == CargoFuncionario.Sindico)
        {
            Notificar("Apenas administradores podem gerenciar síndicos.", TipoErro.AcessoNegado);
            return false;
        }

        return true;
    }

    private bool PodeGerenciarCargo(CargoFuncionario cargo, int condominioId)
    {
        if (_usuarioAtual.Perfil != PerfilUsuario.Sindico) return true;

        if (cargo == CargoFuncionario.Sindico)
        {
            Notificar("Apenas administradores podem cadastrar ou promover síndicos.", TipoErro.AcessoNegado);
            return false;
        }

        if (condominioId > 0 && !_usuarioAtual.PodeAcessarCondominio(condominioId))
        {
            Notificar("Você só pode gerenciar funcionários do seu condomínio.", TipoErro.AcessoNegado);
            return false;
        }

        return true;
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
