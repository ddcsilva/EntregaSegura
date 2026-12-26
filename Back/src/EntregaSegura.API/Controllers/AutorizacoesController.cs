using System.ComponentModel.DataAnnotations;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Infra.Data.Contexts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.API.Controllers;

public record PedidoAutorizacao([Required, EmailAddress, MaxLength(254)] string Email, bool Externa, [MaxLength(100)] string Nome);

[ApiController, Authorize(Roles = nameof(PerfilUsuario.Morador))]
[Route("api/entregas/{id:int}/autorizacoes")]
public class AutorizacoesController(IEntregaRepository entregas, IUsuarioAtual usuario, EntregaSeguraContext db,
    TimeProvider relogio, IEmailService email, IConfiguration config) : ControllerBase
{
    private DateTime Agora => relogio.GetUtcNow().UtcDateTime;

    private async Task<Entrega> DoTitular(int id)
    {
        var e = await entregas.ObterComDetalhesAsync(id, true);
        return e is { FoiRetirada: false, PortariaId: not null } && e.MoradorId == usuario.MoradorId &&
            !e.EnvioEmCurso(Agora) ? e : null;
    }

    [HttpPost]
    public async Task<IActionResult> Criar(int id, PedidoAutorizacao pedido)
    {
        var e = await DoTitular(id);
        if (e == null) return NotFound();
        var destino = pedido.Email.NormalizarEmail();
        if (destino == e.Morador.Pessoa.Email || e.Autorizacoes.Any(a => a.Email == destino && a.Ativa(Agora)))
            return Conflict("Verifique o e-mail ou as autorizações em vigor.");
        int? conta = null;
        var nome = pedido.Nome?.Trim();
        if (!pedido.Externa)
        {
            var pessoa = await db.Moradores.Where(m => m.Pessoa.Email == destino &&
                db.Usuarios.Any(u => u.PessoaId == m.PessoaId && u.Perfil == PerfilUsuario.Morador))
                .Select(m => new { m.Id, m.Pessoa.Nome }).SingleOrDefaultAsync();
            if (pessoa == null) return BadRequest("Confira o e-mail da conta.");
            conta = pessoa.Id;
            nome = pessoa.Nome;
        }
        if (string.IsNullOrWhiteSpace(nome) || nome.Length < 3) return BadRequest("Informe o nome completo.");
        var a = e.Autorizar(conta, nome, destino, Agora);
        await entregas.SalvarAlteracoesAsync();
        return await Enviar(a);
    }

    [HttpDelete("{numero:int}")]
    public async Task<IActionResult> Revogar(int id, int numero)
    {
        var e = await DoTitular(id);
        var a = e?.Autorizacoes.FirstOrDefault(x => x.Id == numero && x.Ativa(Agora));
        if (a == null) return NotFound();
        e.Revogar(a, Agora);
        await entregas.SalvarAlteracoesAsync();
        return NoContent();
    }

    [HttpPost("{numero:int}/reenviar")]
    public async Task<IActionResult> Reenviar(int id, int numero)
    {
        var e = await DoTitular(id);
        var a = e?.Autorizacoes.FirstOrDefault(x => x.Id == numero && x.Ativa(Agora));
        return a == null ? NotFound() : await Enviar(a);
    }

    private async Task<IActionResult> Enviar(AutorizacaoRetirada a)
    {
        var baseWeb = (config["Publico:Url"] ?? config["Cors:Origens:0"] ?? "http://localhost:4200").TrimEnd('/');
        var link = a.MoradorId == null ? $"{baseWeb}/convite#{a.Token}" : $"{baseWeb}/inicio";
        a.RegistrarEnvio(await email.EnviarEmailAsync(a.Email, "Autorização de retirada",
            $"Apresente seu código individual e documento com foto na portaria. Consulte o local e a validade em {link}"));
        await entregas.SalvarAlteracoesAsync();
        return Ok(new { a.Id, a.Enviada });
    }

    // O segredo fica no fragmento do link e no corpo do POST, fora das URLs da API.
    [AllowAnonymous, HttpPost("~/api/convite"), ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> Consultar([FromBody] string chave)
    {
        if (chave?.Length != 64) return NotFound();
        var agora = Agora;
        var convite = await db.Entregas.Where(e => e.Status != StatusEntrega.Retirada && e.PortariaId != null)
            .SelectMany(e => e.Autorizacoes.Where(a => a.Token == chave && a.EncerradaEm == null && a.ExpiraEm > agora),
                (e, a) => new { Portaria = e.Portaria.Nome, e.Portaria.Logradouro, e.Portaria.Numero, e.Portaria.Cidade,
                    a.Codigo, a.ExpiraEm }).SingleOrDefaultAsync();
        return convite == null ? NotFound() : Ok(convite);
    }
}
