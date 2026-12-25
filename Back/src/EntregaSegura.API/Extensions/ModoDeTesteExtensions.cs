using EntregaSegura.API.Configuracoes;
using EntregaSegura.API.Services;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Validations;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace EntregaSegura.API.Extensions;

public static class ModoDeTesteExtensions
{
    /// <summary>
    /// Troca os serviços de e-mail e de senha provisória pelos de teste, se estiverem ligados.
    /// Deve vir depois do registro dos serviços reais.
    /// </summary>
    /// <exception cref="InvalidOperationException">O modo de teste está ligado fora de Development ou a senha é inválida.</exception>
    public static IServiceCollection AddModoDeTeste(this IServiceCollection services, IConfiguration configuration, IHostEnvironment ambiente)
    {
        var options = configuration.GetSection(ModoDeTesteOptions.Secao).Get<ModoDeTesteOptions>() ?? new ModoDeTesteOptions();

        if (!options.EstaLigado()) return services;

        // Verificado já no registro, e não em ValidateOnStart, para que a API pare antes de tocar no banco
        if (!ambiente.IsDevelopment())
            throw new InvalidOperationException(
                $"A seção {ModoDeTesteOptions.Secao} só pode ser usada em Development, e o ambiente atual é {ambiente.EnvironmentName}. " +
                $"Remova {ModoDeTesteOptions.Secao}:{nameof(options.EmailDesligado)} e {ModoDeTesteOptions.Secao}:{nameof(options.SenhaProvisoria)} da configuração.");

        if (options.EmailDesligado)
            services.Replace(ServiceDescriptor.Singleton<IEmailService, EmailDesligadoService>());

        if (options.TemSenhaProvisoria())
        {
            var validacao = new SenhaValidator().Validate(options.SenhaProvisoria);

            if (!validacao.IsValid)
                throw new InvalidOperationException($"{ModoDeTesteOptions.Secao}:{nameof(options.SenhaProvisoria)} é inválida. {validacao}");

            services.Replace(ServiceDescriptor.Singleton<IGeradorDeSenha>(new SenhaProvisoriaFixa(options.SenhaProvisoria)));
        }

        return services;
    }
}
