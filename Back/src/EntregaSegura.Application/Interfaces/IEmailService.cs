namespace EntregaSegura.Application.Interfaces;

public interface IEmailService
{
    /// <returns>Falso se não foi possível enviar; o motivo vai para o log.</returns>
    Task<bool> EnviarEmailAsync(string email, string assunto, string mensagem);
}
