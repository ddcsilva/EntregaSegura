using EntregaSegura.Application.DTOs;

namespace EntregaSegura.Application.Interfaces;

public interface IFuncionarioService
{
    Task<IEnumerable<FuncionarioDTO>> ObterTodosAsync();
    Task<FuncionarioDTO> ObterPorIdAsync(int id);

    /// <returns>O registro salvo, ou nulo se houver erros no notificador.</returns>
    Task<FuncionarioDTO> AdicionarAsync(FuncionarioDTO funcionarioDTO);
    Task<FuncionarioDTO> AtualizarAsync(int id, FuncionarioDTO funcionarioDTO);
    Task<bool> RemoverAsync(int id);

    /// <summary>Gera uma nova senha provisória e a envia por e-mail.</summary>
    Task<bool> ReenviarAcessoAsync(int id);
}
