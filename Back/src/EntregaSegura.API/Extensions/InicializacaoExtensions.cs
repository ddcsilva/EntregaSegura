using EntregaSegura.API.Configuracoes;
using EntregaSegura.Domain.Common;
using EntregaSegura.Infra.Data.Inicializacao;
using Microsoft.Extensions.Options;

namespace EntregaSegura.API.Extensions;

public static class InicializacaoExtensions
{
    public static async Task InicializarBancoAsync(this WebApplication app)
    {
        await using var escopo = app.Services.CreateAsyncScope();

        var options = escopo.ServiceProvider.GetRequiredService<IOptions<InicializacaoOptions>>().Value;
        var inicializador = escopo.ServiceProvider.GetRequiredService<InicializadorDeBanco>();

        if (options.AplicarMigrations)
            await inicializador.AplicarMigrationsAsync();

        if (app.Environment.IsDevelopment() && !string.IsNullOrEmpty(options.SenhaDosDadosDeDemonstracao))
        {
            var relogio = escopo.ServiceProvider.GetRequiredService<TimeProvider>();
            await inicializador.PopularDadosDeDemonstracaoAsync(options.SenhaDosDadosDeDemonstracao, relogio.ObterDataDeHoje());
        }

        var administrador = options.Administrador;

        if (administrador.FoiConfigurado())
            await inicializador.CriarAdministradorInicialAsync(
                administrador.Login, administrador.Email ?? administrador.Login, administrador.Senha);
    }
}
