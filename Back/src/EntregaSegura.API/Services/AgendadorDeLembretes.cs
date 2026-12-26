using EntregaSegura.Application.Services;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Interfaces;

namespace EntregaSegura.API.Services;

public sealed class AgendadorDeLembretes(
    IServiceScopeFactory escopos, TimeProvider relogio, ILogger<AgendadorDeLembretes> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(1), relogio);
        do
        {
            try
            {
                await ProcessarLoteAsync(stoppingToken);
            }
            catch (Exception erro) when (!stoppingToken.IsCancellationRequested)
            {
                logger.LogError(erro, "Falha ao consultar os lembretes de retirada");
            }
        } while (await timer.WaitForNextTickAsync(stoppingToken));
    }

    private async Task ProcessarLoteAsync(CancellationToken token)
    {
        await using var consulta = escopos.CreateAsyncScope();
        var repositorio = consulta.ServiceProvider.GetRequiredService<IEntregaRepository>();
        var ids = await repositorio.ObterIdsParaLembreteAsync(relogio.GetUtcNow().UtcDateTime, token);

        foreach (var id in ids)
        {
            token.ThrowIfCancellationRequested();
            try
            {
                await using var escopo = escopos.CreateAsyncScope();
                await escopo.ServiceProvider.GetRequiredService<EnvioDeAvisos>().ProcessarLembreteAsync(id);
            }
            catch (ConflitoDeDadosException)
            {
                logger.LogInformation("Entrega {Id} alterada durante o processamento do lembrete", id);
            }
            catch (Exception erro) when (!token.IsCancellationRequested)
            {
                logger.LogError(erro, "Falha ao processar o lembrete da entrega {Id}", id);
            }
        }
    }
}
