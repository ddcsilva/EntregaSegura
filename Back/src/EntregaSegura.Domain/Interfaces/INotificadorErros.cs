using EntregaSegura.Domain.Models;

namespace EntregaSegura.Domain.Interfaces;

public interface INotificadorErros
{
    void Handle(NotificacaoErros notificacao);
    IReadOnlyList<NotificacaoErros> ObterNotificacoes();
    bool TemNotificacoes();
}
