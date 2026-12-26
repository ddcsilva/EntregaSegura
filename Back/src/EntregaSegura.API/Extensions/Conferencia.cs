using EntregaSegura.Domain.Enums;
using EntregaSegura.Infra.Data.Contexts;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.API.Extensions;

internal static class Conferencia
{
    // Executado em manutenção, sem HTTP, seed ou agendador. O lote inteiro é validado antes do commit.
    public static async Task ConferirAsync(this WebApplication app, string arquivo)
    {
        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<EntregaSeguraContext>();
        var agora = scope.ServiceProvider.GetRequiredService<TimeProvider>().GetUtcNow().UtcDateTime;
        var pendencias = await db.Entregas.Where(e => e.Status != StatusEntrega.Retirada && e.CondominioOrigem == null)
            .OrderBy(e => e.Id).ToDictionaryAsync(e => e.Id);
        if (arquivo != null)
        {
            var locais = await db.Condominios.Select(c => c.Id).ToListAsync();
            foreach (var linha in await File.ReadAllLinesAsync(arquivo))
            {
                if (string.IsNullOrWhiteSpace(linha)) continue;
                var campos = linha.Split(';', StringSplitOptions.TrimEntries);
                if (campos.Length != 3 || !int.TryParse(campos[0], out var id) || !pendencias.TryGetValue(id, out var entrega)
                    || !int.TryParse(campos[1], out var local) || !locais.Contains(local) || campos[2].Length is < 1 or > 100)
                    throw new InvalidDataException("Use entrega;portaria;responsável, somente com pendências antigas verificadas.");
                if (entrega.PortariaId == local && entrega.ConferidoPor == campos[2]) continue;
                entrega.ConferirGuarda(local, campos[2], agora);
            }
            await db.SaveChangesAsync();
        }
        Console.WriteLine("entrega;portaria;responsável;instanteUTC;situação");
        foreach (var e in pendencias.Values)
            Console.WriteLine($"{e.Id};{e.PortariaId};{e.ConferidoPor};{e.ConferidoEm:O};{(e.PortariaId == null ? "Revisar com administrador" : "Confirmada")}");
    }
}
