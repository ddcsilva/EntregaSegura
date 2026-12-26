using System.Linq.Expressions;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Infra.Data.Contexts;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.Infra.Data.Repositories;

public partial class EntregaRepository : RepositoryBase<Entrega>, IEntregaRepository
{
    public EntregaRepository(EntregaSeguraContext context) : base(context) { }

    public async Task<IReadOnlyList<Entrega>> ObterTodasComDetalhesAsync(Expression<Func<Entrega, bool>> filtro)
    {
        return await IncluirDetalhes(Consultar(rastrearAlteracoes: false))
            .Where(filtro)
            .Include(e => e.Avisos.OrderByDescending(a => a.Id).Take(1))
            .OrderByDescending(e => e.DataRecebimento)
            .ThenByDescending(e => e.Id)
            .ToListAsync();
    }

    public Task<int[]> ObterIdsParaLembreteAsync(DateTime agoraUtc, CancellationToken token)
    {
        var limiteReserva = agoraUtc.AddMinutes(-Entrega.MinutosReserva);
        return _dbSet.Where(e => e.Status == StatusEntrega.Notificada && e.DataNotificacao != null
                && (e.InicioEnvio == null || e.InicioEnvio <= limiteReserva)
                && e.PortariaId != null && e.Portaria.HorasParaLembrete > 0
                && e.DataNotificacao.Value.AddHours(e.Portaria.HorasParaLembrete) <= agoraUtc
                && !e.Avisos.Any(a => a.MoradorId == e.MoradorId && a.Tipo == TipoAviso.Lembrete))
            .OrderBy(e => e.DataNotificacao).ThenBy(e => e.Id)
            .Select(e => e.Id).Take(100).ToArrayAsync(token);
    }

    public Task<Entrega> ObterComDetalhesAsync(int id, bool rastrearAlteracoes = false)
    {
        return IncluirDetalhes(Consultar(rastrearAlteracoes)).Include(e => e.Avisos)
            .FirstOrDefaultAsync(e => e.Id == id);
    }

    private static IQueryable<Entrega> IncluirDetalhes(IQueryable<Entrega> consulta)
    {
        return consulta
            .AsSplitQuery()
            .Include(e => e.Portaria)
            .Include(e => e.Autorizacoes)
            .Include(e => e.Morador).ThenInclude(m => m.Pessoa)
            .Include(e => e.Funcionario).ThenInclude(f => f.Pessoa)
            .Include(e => e.FuncionarioRetirada).ThenInclude(f => f.Pessoa)
            .Include(e => e.Transportadora);
    }
}
