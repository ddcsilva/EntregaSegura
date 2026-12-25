using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Models;

namespace EntregaSegura.Application.Notifications;

public class NotificadorErros : INotificadorErros
{
    private readonly List<NotificacaoErros> _notificacoes = [];

    public void Handle(NotificacaoErros notificacao) => _notificacoes.Add(notificacao);

    public IReadOnlyList<NotificacaoErros> ObterNotificacoes() => _notificacoes;

    public bool TemNotificacoes() => _notificacoes.Count > 0;
}
