using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Domain.Interfaces;

public interface IFuncionarioRepository : IRepositoryBase<Funcionario>
{
    Task<IReadOnlyList<Funcionario>> ObterTodosComDetalhesAsync();
    Task<Funcionario> ObterComDetalhesAsync(int id, bool rastrearAlteracoes = false);
}
