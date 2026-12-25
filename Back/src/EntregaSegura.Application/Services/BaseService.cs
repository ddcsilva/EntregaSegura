using FluentValidation;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Models;

namespace EntregaSegura.Application.Services;

public abstract class BaseService
{
    private readonly INotificadorErros _notificadorErros;

    protected BaseService(INotificadorErros notificadorErros)
    {
        _notificadorErros = notificadorErros;
    }

    protected void Notificar(string mensagem, TipoErro tipo = TipoErro.Validacao)
    {
        _notificadorErros.Handle(new NotificacaoErros(mensagem, tipo));
    }

    protected bool ExecutarValidacao<T>(IValidator<T> validador, T instancia)
    {
        var resultado = validador.Validate(instancia);

        foreach (var erro in resultado.Errors)
            Notificar(erro.ErrorMessage);

        return resultado.IsValid;
    }
}
