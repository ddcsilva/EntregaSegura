using EntregaSegura.Application.Interfaces;

namespace EntregaSegura.API.Services;

/// <summary>
/// Descarta o e-mail e responde como se tivesse sido enviado.
/// Registrado somente com <c>ModoDeTeste:EmailDesligado</c>, em Development.
/// </summary>
public class EmailDesligadoService : IEmailService
{
    private readonly ILogger<EmailDesligadoService> _logger;

    public EmailDesligadoService(ILogger<EmailDesligadoService> logger)
    {
        _logger = logger;
    }

    public Task<bool> EnviarEmailAsync(string email, string assunto, string mensagem)
    {
        _logger.LogInformation("E-mail \"{Assunto}\" descartado (ModoDeTeste:EmailDesligado)", assunto);

        return Task.FromResult(true);
    }
}
