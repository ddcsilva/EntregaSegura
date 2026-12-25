using System.Linq.Expressions;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Infra.Data.Contexts;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.Infra.Data.Repositories;

public class EntregaRepository : RepositoryBase<Entrega>, IEntregaRepository
{
    public EntregaRepository(EntregaSeguraContext context) : base(context) { }

    public async Task<IReadOnlyList<Entrega>> ObterTodasComDetalhesAsync(Expression<Func<Entrega, bool>> filtro)
    {
        return await IncluirDetalhes(Consultar(rastrearAlteracoes: false))
            .Where(filtro)
            .OrderByDescending(e => e.DataRecebimento)
            .ThenByDescending(e => e.Id)
            .ToListAsync();
    }

    public Task<Entrega> ObterComDetalhesAsync(int id, bool rastrearAlteracoes = false)
    {
        return IncluirDetalhes(Consultar(rastrearAlteracoes)).FirstOrDefaultAsync(e => e.Id == id);
    }

    private static IQueryable<Entrega> IncluirDetalhes(IQueryable<Entrega> consulta)
    {
        return consulta
            .Include(e => e.Morador).ThenInclude(m => m.Unidade).ThenInclude(u => u.Condominio)
            .Include(e => e.Morador).ThenInclude(m => m.Pessoa)
            .Include(e => e.Funcionario).ThenInclude(f => f.Pessoa)
            .Include(e => e.FuncionarioRetirada).ThenInclude(f => f.Pessoa)
            .Include(e => e.Transportadora);
    }
}
