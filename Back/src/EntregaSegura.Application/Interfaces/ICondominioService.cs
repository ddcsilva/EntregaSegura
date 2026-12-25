using EntregaSegura.Application.DTOs;

namespace EntregaSegura.Application.Interfaces;

public interface ICondominioService
{
    Task<IEnumerable<CondominioDTO>> ObterTodosAsync();
    Task<CondominioDTO> ObterPorIdAsync(int id);

    /// <returns>O registro salvo, ou nulo se houver erros no notificador.</returns>
    Task<CondominioDTO> AdicionarAsync(CondominioDTO condominioDTO);
    Task<CondominioDTO> AtualizarAsync(int id, CondominioDTO condominioDTO);
    Task<bool> RemoverAsync(int id);
}
