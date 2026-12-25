using System.Linq.Expressions;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Domain.Interfaces;

public interface IEntregaRepository : IRepositoryBase<Entrega>
{
    Task<IReadOnlyList<Entrega>> ObterTodasComDetalhesAsync(Expression<Func<Entrega, bool>> filtro);
    Task<Entrega> ObterComDetalhesAsync(int id, bool rastrearAlteracoes = false);
}
