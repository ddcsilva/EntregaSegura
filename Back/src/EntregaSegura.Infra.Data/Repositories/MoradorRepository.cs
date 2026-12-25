using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Infra.Data.Contexts;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.Infra.Data.Repositories;

public class MoradorRepository : RepositoryBase<Morador>, IMoradorRepository
{
    public MoradorRepository(EntregaSeguraContext context) : base(context) { }

    public async Task<IReadOnlyList<Morador>> ObterTodosComDetalhesAsync(int? condominioId)
    {
        return await IncluirDetalhes(Consultar(rastrearAlteracoes: false))
            .Where(m => condominioId == null || m.Unidade.CondominioId == condominioId)
            .OrderBy(m => m.Pessoa.Nome)
            .ToListAsync();
    }

    public Task<Morador> ObterComDetalhesAsync(int id, bool rastrearAlteracoes = false)
    {
        return IncluirDetalhes(Consultar(rastrearAlteracoes)).FirstOrDefaultAsync(m => m.Id == id);
    }

    private static IQueryable<Morador> IncluirDetalhes(IQueryable<Morador> consulta)
    {
        return consulta
            .Include(m => m.Pessoa)
            .Include(m => m.Unidade).ThenInclude(u => u.Condominio);
    }
}
