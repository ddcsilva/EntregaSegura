using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using EntregaSegura.Application.Helpers;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Application.Notifications;
using EntregaSegura.Application.Services;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Infra.Data.Contexts;
using EntregaSegura.Infra.Data.Inicializacao;
using EntregaSegura.Infra.Data.Repositories;

namespace EntregaSegura.Infra.IoC;

public static class DependencyInjection
{
    public static IServiceCollection AddAplicacao(this IServiceCollection services, string connectionString)
    {
        services.AddSingleton(TimeProvider.System);

        services.AddDbContext<EntregaSeguraContext>(options => options.UseSqlServer(connectionString));
        services.AddScoped<InicializadorDeBanco>();

        services.AddScoped<ICondominioRepository, CondominioRepository>();
        services.AddScoped<IEntregaRepository, EntregaRepository>();
        services.AddScoped<IPessoaRepository, PessoaRepository>();
        services.AddScoped<IFuncionarioRepository, FuncionarioRepository>();
        services.AddScoped<IMoradorRepository, MoradorRepository>();
        services.AddScoped<ITransportadoraRepository, TransportadoraRepository>();
        services.AddScoped<IUnidadeRepository, UnidadeRepository>();
        services.AddScoped<IUsuarioRepository, UsuarioRepository>();

        services.AddScoped<INotificadorErros, NotificadorErros>();
        services.AddSingleton<IGeradorDeSenha, GeradorDeSenha>();
        services.AddScoped<IContaDeAcessoService, ContaDeAcessoService>();
        services.AddScoped<ICondominioService, CondominioService>();
        services.AddScoped<EnvioDeAvisos>();
        services.AddScoped<IEntregaService, EntregaService>();
        services.AddScoped<IFuncionarioService, FuncionarioService>();
        services.AddScoped<IMoradorService, MoradorService>();
        services.AddScoped<ITransportadoraService, TransportadoraService>();
        services.AddScoped<IUnidadeService, UnidadeService>();
        services.AddScoped<IUsuarioService, UsuarioService>();

        return services;
    }
}
