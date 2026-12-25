using System.Linq.Expressions;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Infra.Data.Contexts;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.Infra.Data.Repositories;

public abstract class RepositoryBase<TEntity> : IRepositoryBase<TEntity> where TEntity : EntityBase
{
    protected readonly EntregaSeguraContext _context;
    protected readonly DbSet<TEntity> _dbSet;

    protected RepositoryBase(EntregaSeguraContext context)
    {
        _context = context;
        _dbSet = context.Set<TEntity>();
    }

    public async Task<IReadOnlyList<TEntity>> BuscarTodosAsync()
    {
        return await _dbSet.AsNoTracking().ToListAsync();
    }

    public async Task<IReadOnlyList<TEntity>> BuscarPorCondicaoAsync(Expression<Func<TEntity, bool>> condicao)
    {
        return await _dbSet.AsNoTracking().Where(condicao).ToListAsync();
    }

    public Task<TEntity> BuscarPorIdAsync(int id, bool rastrearAlteracoes = false)
    {
        return Consultar(rastrearAlteracoes).FirstOrDefaultAsync(entidade => entidade.Id == id);
    }

    public Task<bool> ExisteAsync(Expression<Func<TEntity, bool>> condicao)
    {
        return _dbSet.AnyAsync(condicao);
    }

    public void Adicionar(TEntity entity)
    {
        _dbSet.Add(entity);
    }

    public void AdicionarVarios(IEnumerable<TEntity> entities)
    {
        _dbSet.AddRange(entities);
    }

    public void Remover(TEntity entity)
    {
        _dbSet.Remove(entity);
    }

    public async Task SalvarAlteracoesAsync()
    {
        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException excecao) when (EhConflitoDeDados(excecao))
        {
            throw new ConflitoDeDadosException(excecao);
        }
    }

    protected IQueryable<TEntity> Consultar(bool rastrearAlteracoes)
    {
        return rastrearAlteracoes ? _dbSet : _dbSet.AsNoTracking();
    }

    private static bool EhConflitoDeDados(DbUpdateException excecao)
    {
        const int indiceUnicoViolado = 2601;
        const int restricaoUnicaViolada = 2627;
        const int chaveEstrangeiraViolada = 547;

        return excecao is DbUpdateConcurrencyException
            || excecao.InnerException is SqlException { Number: indiceUnicoViolado or restricaoUnicaViolada or chaveEstrangeiraViolada };
    }
}
