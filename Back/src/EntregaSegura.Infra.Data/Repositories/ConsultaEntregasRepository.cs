using System.Linq.Expressions;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Models;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.Infra.Data.Repositories;

public partial class EntregaRepository
{
    public Task<Dictionary<int, int>> VolumesAsync(Expression<Func<Entrega, bool>> acesso, CancellationToken token) =>
        _dbSet.AsNoTracking().Where(acesso)
            .GroupBy(e => e.TransportadoraId)
            .Select(g => new { Id = g.Key, Total = g.Count() })
            .ToDictionaryAsync(g => g.Id, g => g.Total, token);

    public async Task<ResumoEntregas> ResumirAsync(Expression<Func<Entrega, bool>> acesso,
        DateOnly hoje, DateTime inicioUtc, bool gestao, CancellationToken token)
    {
        var baseVisivel = _dbSet.AsNoTracking().Where(acesso);
        var locais = await baseVisivel.Where(e => e.Status != StatusEntrega.Retirada)
            .GroupBy(e => new { e.PortariaId, e.BlocoOrigem })
            .Select(g => new FilaLocal(g.Key.PortariaId, g.Key.BlocoOrigem,
                g.Count(e => e.Status == StatusEntrega.Recebida), g.Count(e => e.Status == StatusEntrega.Notificada),
                g.Count(e => e.PortariaId != null && e.DataRecebimento.AddDays(e.Portaria.DiasParaAtraso) <= hoje)))
            .ToListAsync(token);
        var retiradas = await baseVisivel.CountAsync(e => e.DataRetirada >= inicioUtc &&
            e.DataRetirada < inicioUtc.AddDays(1), token);
        List<Movimento> movimento = gestao ? await baseVisivel
            .Where(e => e.DataRecebimento >= hoje.AddDays(-29) && e.DataRecebimento <= hoje)
            .GroupBy(e => e.DataRecebimento).OrderBy(g => g.Key)
            .Select(g => new Movimento(g.Key, g.Count())).ToListAsync(token) : [];
        return new(locais, retiradas, movimento);
    }

    public async Task<PaginaEntregas<Entrega>> PaginarAsync(Expression<Func<Entrega, bool>> acesso,
        ConsultaEntregas filtro, int? morador, DateOnly hoje, DateTime agora, CancellationToken token)
    {
        var consulta = _dbSet.AsNoTracking().Where(acesso);
        if (morador == null && filtro.Condominio is int condominio) consulta = consulta.Where(e => e.PortariaId == condominio);
        if (morador == null && filtro.Bloco is int bloco) consulta = consulta.Where(e => (e.BlocoOrigem ?? 0) == bloco);

        // Uma autorização recebida não permite pesquisar nem ordenar por dados privados do destinatário.
        if (!string.IsNullOrWhiteSpace(filtro.Pesquisa))
        {
            consulta = Pesquisar(consulta, filtro.Pesquisa.Trim(), morador);
        }

        var escopo = consulta.Select(e => new
        {
            Item = e,
            Atrasada = e.Status != StatusEntrega.Retirada && e.PortariaId != null &&
                e.DataRecebimento.AddDays(e.Portaria.DiasParaAtraso) <= hoje,
            RecebidaPorOutro = morador != null && e.MoradorId != morador,
            Autorizacao = morador != null && (e.MoradorId != morador ||
                e.Autorizacoes.Any(a => a.EncerradaEm == null && a.ExpiraEm > agora))
        });
        // Agrupar no banco também evita somar subconsultas de autorização dentro de um COUNT no SQL Server.
        var grupos = await escopo.GroupBy(x => new { x.Item.Status, x.Atrasada, x.RecebidaPorOutro, x.Autorizacao })
            .Select(g => new { g.Key, Quantidade = g.Count() }).ToListAsync(token);
        int Contar(StatusEntrega status) => grupos.Where(g => !g.Key.RecebidaPorOutro && g.Key.Status == status)
            .Sum(g => g.Quantidade);
        var totais = new TotaisEntregas(grupos.Sum(g => g.Quantidade),
            Contar(StatusEntrega.Recebida), Contar(StatusEntrega.Notificada), Contar(StatusEntrega.Retirada),
            grupos.Where(g => g.Key.Atrasada && !g.Key.RecebidaPorOutro).Sum(g => g.Quantidade),
            grupos.Where(g => g.Key.Autorizacao).Sum(g => g.Quantidade));
        var (filtradas, total) = filtro.Status switch
        {
            "recebida" => (escopo.Where(x => !x.RecebidaPorOutro && x.Item.Status == StatusEntrega.Recebida), totais.Recebida),
            "notificada" => (escopo.Where(x => !x.RecebidaPorOutro && x.Item.Status == StatusEntrega.Notificada), totais.Notificada),
            "retirada" => (escopo.Where(x => x.Item.Status == StatusEntrega.Retirada), totais.Retirada),
            "pendentes" => (escopo.Where(x => !x.RecebidaPorOutro && x.Item.Status != StatusEntrega.Retirada), totais.Pendentes),
            "atrasadas" => (escopo.Where(x => !x.RecebidaPorOutro && x.Atrasada), totais.Atrasadas),
            "autorizacoes" => (escopo.Where(x => x.Autorizacao), totais.Autorizacoes),
            _ => (escopo, totais.Todas)
        };
        var itens = filtradas.Select(x => x.Item);
        var ordenadas = filtro.Ordem switch
        {
            "descricao" => itens.OrderBy(e => morador != null && e.MoradorId != morador ? "Retirada autorizada" : e.Descricao),
            "-descricao" => itens.OrderByDescending(e => morador != null && e.MoradorId != morador ? "Retirada autorizada" : e.Descricao),
            "unidade" when morador == null => itens.OrderBy(e => e.EnderecoOrigem),
            "-unidade" when morador == null => itens.OrderByDescending(e => e.EnderecoOrigem),
            "nomeMorador" when morador == null => itens.OrderBy(e => e.Morador.Pessoa.Nome),
            "-nomeMorador" when morador == null => itens.OrderByDescending(e => e.Morador.Pessoa.Nome),
            "nomeCondominio" => itens.OrderBy(e => e.Portaria.Nome),
            "-nomeCondominio" => itens.OrderByDescending(e => e.Portaria.Nome),
            "status" => itens.OrderBy(e => e.Status),
            "-status" => itens.OrderByDescending(e => e.Status),
            "dataRecebimento" => itens.OrderBy(e => e.DataRecebimento),
            "-dataRecebimento" => itens.OrderByDescending(e => e.DataRecebimento),
            _ when filtro.Status == "retirada" => itens.OrderByDescending(e => e.DataRetirada),
            _ when filtro.Status is "atrasadas" or "pendentes" => itens.OrderBy(e => e.DataRecebimento),
            _ => itens.OrderByDescending(e => e.DataRecebimento)
        };
        var tamanho = Math.Clamp(filtro.Itens, 1, 50);
        var pagina = Math.Clamp(filtro.Pagina - 1L, 0, Math.Max(0, (total - 1) / tamanho));
        var linhas = await IncluirDetalhes(ordenadas.ThenByDescending(e => e.Id)
            .Skip((int)pagina * tamanho).Take(tamanho))
            .Include(e => e.Avisos.OrderByDescending(a => a.Id).Take(1)).ToListAsync(token);
        return new(linhas, total, totais);
    }

    private IQueryable<Entrega> Pesquisar(IQueryable<Entrega> consulta, string pesquisa, int? morador)
    {
        var texto = pesquisa.ToLowerInvariant();
        if (DateOnly.TryParseExact(texto, ["dd/MM/yyyy", "yyyy-MM-dd"], System.Globalization.CultureInfo.InvariantCulture,
            System.Globalization.DateTimeStyles.None, out var data))
            return consulta.Where(e => e.DataRecebimento == data);
        if (morador == null)
        {
            if (texto is "lembrete enviado" or "falha no envio" or "sem confirmação" or "sem confirmacao")
            {
                var falha = texto == "falha no envio";
                var lembrete = texto == "lembrete enviado";
                return consulta.Where(e => e.Status != StatusEntrega.Retirada && e.Avisos
                    .OrderByDescending(a => a.Id).Take(1)
                    .Any(a => a.MoradorId == e.MoradorId && (falha ? a.Enviado == false :
                        lembrete ? a.Tipo == TipoAviso.Lembrete && a.Enviado == true : a.Enviado == null)));
            }
            if (Enum.TryParse<StatusEntrega>(texto, true, out var status) && Enum.IsDefined(status) && char.IsLetter(texto[0]))
                return consulta.Where(e => e.Status == status);
        }

        var sqlServer = _context.Database.IsSqlServer();
        foreach (var termo in texto.Split(' ', StringSplitOptions.RemoveEmptyEntries).Distinct().Take(12))
        {
            var campos = consulta.Select(e => new
            {
                Item = e,
                Texto = (e.Portaria.Nome ?? "") + " " + (morador != null && e.MoradorId != morador
                    ? "retirada autorizada"
                    : e.Descricao + " " + e.Morador.Pessoa.Nome + " " + (e.EnderecoOrigem ?? "") + " " + e.Transportadora.Nome)
            });
            consulta = (sqlServer
                ? campos.Where(x => EF.Functions.Collate(x.Texto, "Latin1_General_100_CI_AI").Contains(termo))
                : campos.Where(x => x.Texto.ToLower().Contains(termo))).Select(x => x.Item);
        }
        return consulta;
    }
}
