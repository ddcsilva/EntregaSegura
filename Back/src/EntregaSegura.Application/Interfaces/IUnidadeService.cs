using EntregaSegura.Application.DTOs;

namespace EntregaSegura.Application.Interfaces;

public interface IUnidadeService
{
    Task<IEnumerable<UnidadeDTO>> ObterTodasAsync();
    Task<IEnumerable<UnidadeDTO>> ObterPorCondominioAsync(int condominioId);
    Task<UnidadeDTO> ObterPorIdAsync(int id);

    /// <returns>O registro salvo, ou nulo se houver erros no notificador.</returns>
    Task<UnidadeDTO> AdicionarAsync(UnidadeDTO unidadeDTO);
    Task<bool> AdicionarEmMassaAsync(UnidadesEmMassaDTO unidadesDTO);
    Task<UnidadeDTO> AtualizarAsync(int id, UnidadeDTO unidadeDTO);
    Task<bool> RemoverAsync(int id);
}
