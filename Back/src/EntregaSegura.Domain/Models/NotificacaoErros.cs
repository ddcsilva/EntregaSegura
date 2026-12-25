using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Domain.Models;

public class NotificacaoErros
{
    public NotificacaoErros(string mensagem, TipoErro tipo = TipoErro.Validacao)
    {
        Mensagem = mensagem;
        Tipo = tipo;
    }

    public string Mensagem { get; }
    public TipoErro Tipo { get; }
}
