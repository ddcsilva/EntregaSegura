using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Domain.Interfaces;

public interface IUnidadeRepository : IRepositoryBase<Unidade>
{
    Task<Dictionary<int, int>> ContarPorCondominioAsync(int? condominioId);
    /// <param name="condominioId">Nulo para trazer as unidades de todos os condomínios.</param>
    Task<IReadOnlyList<Unidade>> ObterTodasComCondominioAsync(int? condominioId);
    Task<Unidade> ObterComCondominioAsync(int id, bool rastrearAlteracoes = false);
}
