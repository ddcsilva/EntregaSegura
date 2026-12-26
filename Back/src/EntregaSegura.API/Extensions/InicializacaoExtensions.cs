using EntregaSegura.API.Configuracoes;
using EntregaSegura.Domain.Common;
using EntregaSegura.Infra.Data.Inicializacao;
using Microsoft.Extensions.Options;

namespace EntregaSegura.API.Extensions;

public static class InicializacaoExtensions
{
    public static async Task InicializarBancoAsync(this WebApplication app, bool ampliarDemo)
    {
        await using var escopo = app.Services.CreateAsyncScope();

        var options = escopo.ServiceProvider.GetRequiredService<IOptions<InicializacaoOptions>>().Value;
        var inicializador = escopo.ServiceProvider.GetRequiredService<InicializadorDeBanco>();

        if (ampliarDemo && string.IsNullOrEmpty(options.SenhaDosDadosDeDemonstracao))
            throw new InvalidOperationException("Configure a senha dos dados de demonstração.");

        if (options.AplicarMigrations)
            await inicializador.AplicarMigrationsAsync();

        if (app.Environment.IsDevelopment() && !string.IsNullOrEmpty(options.SenhaDosDadosDeDemonstracao))
        {
            var relogio = escopo.ServiceProvider.GetRequiredService<TimeProvider>();
            var hoje = relogio.ObterDataDeHoje();
            await inicializador.PopularDadosDeDemonstracaoAsync(options.SenhaDosDadosDeDemonstracao, hoje);
            if (ampliarDemo)
                await inicializador.AmpliarDemonstracaoAsync(options.SenhaDosDadosDeDemonstracao, hoje, relogio.GetUtcNow().UtcDateTime);
        }

        var administrador = options.Administrador;

        if (administrador.FoiConfigurado())
            await inicializador.CriarAdministradorInicialAsync(
                administrador.Login, administrador.Email ?? administrador.Login, administrador.Senha);
    }
}
