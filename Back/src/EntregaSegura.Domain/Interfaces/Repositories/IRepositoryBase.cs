using System.Linq.Expressions;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Domain.Interfaces;

public interface IRepositoryBase<TEntity> where TEntity : EntityBase
{
    Task<IReadOnlyList<TEntity>> BuscarTodosAsync();
    Task<IReadOnlyList<TEntity>> BuscarPorCondicaoAsync(Expression<Func<TEntity, bool>> condicao);
    Task<TEntity> BuscarPorIdAsync(int id, bool rastrearAlteracoes = false);
    Task<bool> ExisteAsync(Expression<Func<TEntity, bool>> condicao);

    void Adicionar(TEntity entity);
    void AdicionarVarios(IEnumerable<TEntity> entities);
    void Remover(TEntity entity);

    /// <summary>
    /// Grava em uma única transação tudo o que foi alterado na requisição,
    /// inclusive por outros repositórios.
    /// </summary>
    /// <exception cref="Common.ConflitoDeDadosException">Os dados conflitam com outra operação.</exception>
    Task SalvarAlteracoesAsync();
}
