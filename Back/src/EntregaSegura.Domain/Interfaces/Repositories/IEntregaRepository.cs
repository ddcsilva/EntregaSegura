using EntregaSegura.Domain.Models;
using System.Linq.Expressions;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Domain.Interfaces;

public interface IEntregaRepository : IRepositoryBase<Entrega>
{
    Task<IReadOnlyList<Entrega>> ObterTodasComDetalhesAsync(Expression<Func<Entrega, bool>> filtro);
    Task<ResumoEntregas> ResumirAsync(Expression<Func<Entrega, bool>> acesso, DateOnly hoje, DateTime inicioUtc,
        bool gestao, CancellationToken token);
    Task<PaginaEntregas<Entrega>> PaginarAsync(Expression<Func<Entrega, bool>> acesso, ConsultaEntregas filtro,
        int? morador, DateOnly hoje, DateTime agora, CancellationToken token);
    Task<int[]> ObterIdsParaLembreteAsync(DateTime agoraUtc, CancellationToken token);
    Task<Entrega> ObterComDetalhesAsync(int id, bool rastrearAlteracoes = false);
}
