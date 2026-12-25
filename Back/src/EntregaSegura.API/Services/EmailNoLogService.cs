using EntregaSegura.Application.Interfaces;

namespace EntregaSegura.API.Services;

/// <summary>
/// Escreve o e-mail no log em vez de enviá-lo, inclusive com a senha provisória.
/// Registrado somente em Development.
/// </summary>
public class EmailNoLogService : IEmailService
{
    private readonly ILogger<EmailNoLogService> _logger;

    public EmailNoLogService(ILogger<EmailNoLogService> logger)
    {
        _logger = logger;
    }

    public Task<bool> EnviarEmailAsync(string email, string assunto, string mensagem)
    {
        _logger.LogInformation("E-mail não enviado (ambiente de desenvolvimento)\nPara: {Email}\nAssunto: {Assunto}\n\n{Mensagem}",
            email, assunto, mensagem);

        return Task.FromResult(true);
    }
}
