using Microsoft.EntityFrameworkCore;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Infra.Data.Contexts;

namespace EntregaSegura.Infra.Data.Repositories;

public class UnidadeRepository : RepositoryBase<Unidade>, IUnidadeRepository
{
    public UnidadeRepository(EntregaSeguraContext context) : base(context) { }

    public Task<Dictionary<int, int>> ContarPorCondominioAsync(int? condominioId) =>
        Consultar(rastrearAlteracoes: false)
            .Where(u => condominioId == null || u.CondominioId == condominioId)
            .GroupBy(u => u.CondominioId)
            .Select(g => new { Id = g.Key, Total = g.Count() })
            .ToDictionaryAsync(g => g.Id, g => g.Total);

    public async Task<IReadOnlyList<Unidade>> ObterTodasComCondominioAsync(int? condominioId)
    {
        return await Consultar(rastrearAlteracoes: false)
            .Include(u => u.Condominio)
            .Include(u => u.Moradores)
            .Where(u => condominioId == null || u.CondominioId == condominioId)
            .OrderBy(u => u.Condominio.Nome)
            .ThenBy(u => u.Bloco)
            .ThenBy(u => u.Andar)
            .ThenBy(u => u.Numero)
            .ToListAsync();
    }

    public Task<Unidade> ObterComCondominioAsync(int id, bool rastrearAlteracoes = false)
    {
        return Consultar(rastrearAlteracoes)
            .Include(u => u.Condominio)
            .Include(u => u.Moradores)
            .FirstOrDefaultAsync(u => u.Id == id);
    }
}
