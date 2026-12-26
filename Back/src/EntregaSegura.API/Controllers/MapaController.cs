using EntregaSegura.API.Autenticacao;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Infra.Data.Contexts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.API.Controllers;

[ApiController, Authorize(Roles = PerfisDeAcesso.Gestao)]
[Route("api/condominios/{id:int}/mapa")]
public class MapaController(EntregaSeguraContext db, IUsuarioAtual usuario, TimeProvider relogio) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Mapa(int id, int bloco = 1, CancellationToken token = default)
    {
        if (!usuario.PodeAcessarCondominio(id)) return NotFound();
        var c = await db.Condominios.AsNoTracking().SingleOrDefaultAsync(c => c.Id == id, token);
        if (c == null || !c.Comporta(bloco, 1, 1)) return NotFound();
        var limite = c.LimiteParaAtraso(relogio.ObterDataDeHoje());
        var unidades = db.Unidades.Where(u => u.CondominioId == id);
        var fila = db.Entregas.Where(e => e.PortariaId == id && e.Status != StatusEntrega.Retirada);
        var ocupacao = await unidades.GroupBy(u => u.Bloco)
            .Select(g => new { Bloco = g.Key, Total = g.Count() }).ToDictionaryAsync(x => x.Bloco, token);
        var totais = await fila.GroupBy(e => e.BlocoOrigem ?? 0)
            .Select(g => new { Bloco = g.Key, Total = g.Count(), Atrasadas = g.Count(e => e.DataRecebimento <= limite) })
            .ToDictionaryAsync(x => x.Bloco, token);
        var portas = await unidades.Where(u => u.Bloco == bloco)
            .OrderByDescending(u => u.Andar).ThenBy(u => u.Numero)
            .Select(u => new
            {
                u.Id, u.Numero, u.Andar, Moradores = u.Moradores.Count,
                Pendentes = fila.Count(e => e.UnidadeOrigemId == u.Id),
                Atrasadas = fila.Count(e => e.UnidadeOrigemId == u.Id && e.DataRecebimento <= limite)
            }).ToListAsync(token);
        var blocos = Enumerable.Range(1, c.QuantidadeBlocos).Select(n => new
        {
            Numero = n, Unidades = ocupacao.GetValueOrDefault(n)?.Total ?? 0,
            Pendentes = totais.GetValueOrDefault(n)?.Total ?? 0, Atrasadas = totais.GetValueOrDefault(n)?.Atrasadas ?? 0
        });
        return Ok(new
        {
            c.Id, c.Nome, c.QuantidadeAndares, c.QuantidadeUnidades, c.QuantidadeBlocos, c.DiasParaAtraso, c.HorasParaLembrete,
            Blocos = blocos, Portas = portas, SemUnidade = totais.GetValueOrDefault(0)?.Total ?? 0,
            Pendentes = totais.Values.Sum(t => t.Total), Atrasadas = totais.Values.Sum(t => t.Atrasadas)
        });
    }

    [HttpGet("moradores")]
    public async Task<IActionResult> BuscarMorador(int id, string nome, CancellationToken token)
    {
        if (!usuario.PodeAcessarCondominio(id)) return NotFound();
        if (string.IsNullOrWhiteSpace(nome) || nome.Trim().Length is < 2 or > 100) return BadRequest();
        var termo = nome.Trim().ToLowerInvariant();
        var moradores = db.Moradores.Where(m => m.Unidade.CondominioId == id);
        moradores = db.Database.IsSqlServer()
            ? moradores.Where(m => EF.Functions.Collate(m.Pessoa.Nome, "Latin1_General_100_CI_AI").Contains(termo))
            : moradores.Where(m => m.Pessoa.Nome.ToLower().Contains(termo));
        return Ok(await moradores
            .OrderBy(m => m.Pessoa.Nome).ThenBy(m => m.Id)
            .Select(m => new { m.Id, m.Pessoa.Nome, Unidade = m.Unidade.Id, m.Unidade.Bloco, m.Unidade.Andar, m.Unidade.Numero })
            .Take(10).ToListAsync(token));
    }

    [HttpGet("{unidade:int}")]
    public async Task<IActionResult> Ficha(int id, int unidade, int pagina = 1, CancellationToken token = default)
    {
        if (!usuario.PodeAcessarCondominio(id) || pagina is < 1 or > 100000) return NotFound();
        var porta = await db.Unidades.Where(u => u.Id == unidade && u.CondominioId == id)
            .Select(u => new { u.Numero, u.Andar, u.Bloco, Moradores = u.Moradores.Select(m =>
                new { m.Id, m.Pessoa.Nome, m.Ramal, m.Pessoa.Telefone }) }).SingleOrDefaultAsync(token);
        if (porta == null) return NotFound();
        var hoje = relogio.ObterDataDeHoje();
        var registros = db.Entregas.Where(e => e.PortariaId == id && e.UnidadeOrigemId == unidade)
            .Select(e => new { e.Id, e.Descricao, e.DataRecebimento, e.DataRetirada, e.EnderecoOrigem, e.CondominioOrigem,
                Atrasada = e.DataRetirada == null && e.DataRecebimento.AddDays(e.Portaria.DiasParaAtraso) <= hoje,
                Nome = e.Morador.Pessoa.Nome, e.RetiradoPor });
        var fila = await registros.Where(e => e.DataRetirada == null).OrderBy(e => e.DataRecebimento).ToListAsync(token);
        var anteriores = await registros.Where(e => e.DataRetirada != null)
            .OrderByDescending(e => e.DataRetirada).ThenByDescending(e => e.Id)
            .Skip((pagina - 1) * 5).Take(6).ToListAsync(token);
        return Ok(new { porta.Numero, porta.Andar, porta.Bloco, porta.Moradores,
            Pendentes = fila, Historico = anteriores.Take(5), Proxima = anteriores.Count > 5 });
    }
}
