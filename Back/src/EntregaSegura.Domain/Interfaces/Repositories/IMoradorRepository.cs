using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Domain.Interfaces;

public interface IMoradorRepository : IRepositoryBase<Morador>
{
    /// <param name="condominioId">Nulo para trazer os moradores de todos os condomínios.</param>
    Task<IReadOnlyList<Morador>> ObterTodosComDetalhesAsync(int? condominioId);
    Task<Morador> ObterComDetalhesAsync(int id, bool rastrearAlteracoes = false);
}
