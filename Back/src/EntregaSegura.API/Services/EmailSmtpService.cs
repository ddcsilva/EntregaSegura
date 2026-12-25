using System.Net;
using System.Net.Mail;
using EntregaSegura.API.Configuracoes;
using EntregaSegura.Application.Interfaces;
using Microsoft.Extensions.Options;

namespace EntregaSegura.API.Services;

public class EmailSmtpService : IEmailService
{
    private readonly EmailOptions _options;
    private readonly ILogger<EmailSmtpService> _logger;

    public EmailSmtpService(IOptions<EmailOptions> options, ILogger<EmailSmtpService> logger)
    {
        _options = options.Value;
        _logger = logger;
    }

    public async Task<bool> EnviarEmailAsync(string email, string assunto, string mensagem)
    {
        try
        {
            using var cliente = new SmtpClient(_options.Servidor, _options.Porta);
            cliente.Credentials = new NetworkCredential(_options.Usuario, _options.Senha);
            cliente.EnableSsl = true;

            // SmtpClient.Timeout só vale para o envio síncrono: sem este limite, um servidor travado prenderia a requisição
            using var limite = new CancellationTokenSource(TimeSpan.FromSeconds(_options.LimiteEmSegundos));

            await cliente.SendMailAsync(_options.Remetente, email, assunto, mensagem, limite.Token);

            return true;
        }
        catch (Exception excecao) when (excecao is SmtpException or FormatException or OperationCanceledException)
        {
            // A mensagem não vai para o log porque pode conter uma senha provisória
            _logger.LogError(excecao, "Falha ao enviar o e-mail \"{Assunto}\"", assunto);
            return false;
        }
    }
}
