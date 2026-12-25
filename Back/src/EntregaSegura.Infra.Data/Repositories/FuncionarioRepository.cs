using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Infra.Data.Contexts;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.Infra.Data.Repositories;

public class FuncionarioRepository : RepositoryBase<Funcionario>, IFuncionarioRepository
{
    public FuncionarioRepository(EntregaSeguraContext context) : base(context) { }

    public async Task<IReadOnlyList<Funcionario>> ObterTodosComDetalhesAsync(int? condominioId = null)
    {
        return await IncluirDetalhes(Consultar(rastrearAlteracoes: false))
            .Where(f => condominioId == null || f.CondominioId == condominioId)
            .OrderBy(f => f.Pessoa.Nome)
            .ToListAsync();
    }

    public Task<Funcionario> ObterComDetalhesAsync(int id, bool rastrearAlteracoes = false)
    {
        return IncluirDetalhes(Consultar(rastrearAlteracoes)).FirstOrDefaultAsync(f => f.Id == id);
    }

    private static IQueryable<Funcionario> IncluirDetalhes(IQueryable<Funcionario> consulta)
    {
        return consulta
            .Include(f => f.Pessoa)
            .Include(f => f.Condominio);
    }
}
