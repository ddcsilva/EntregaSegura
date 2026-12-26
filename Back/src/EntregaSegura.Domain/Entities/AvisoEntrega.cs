namespace EntregaSegura.Domain.Entities;

public enum TipoAviso { Inicial = 1, Reenvio = 2, Lembrete = 3 }

/// <summary>Uma tentativa de aviso. Não armazena o código de retirada nem o corpo do e-mail.</summary>
public sealed class AvisoEntrega : EntityBase
{
    private AvisoEntrega() { }

    internal AvisoEntrega(int moradorId, TipoAviso tipo, DateTime instanteUtc)
    {
        MoradorId = moradorId;
        Tipo = tipo;
        Instante = instanteUtc;
    }

    public int EntregaId { get; private set; }
    public int MoradorId { get; private set; }
    public TipoAviso Tipo { get; private set; }
    public DateTime Instante { get; private set; }
    // Nulo significa que ainda não houve confirmação do servidor de e-mail.
    public bool? Enviado { get; private set; }

    internal void Concluir(bool enviado) => Enviado = enviado;
}
