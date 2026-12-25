namespace EntregaSegura.Domain.Entities;

public abstract class EntityBase
{
    public int Id { get; protected set; }

    // Preenchidas pelo contexto do banco ao salvar, sempre em UTC
    public DateTime DataCriacao { get; private set; }
    public DateTime DataAtualizacao { get; private set; }
}
