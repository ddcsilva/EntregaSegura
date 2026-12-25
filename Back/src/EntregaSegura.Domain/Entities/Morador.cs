namespace EntregaSegura.Domain.Entities;

public sealed class Morador : EntityBase
{
    private readonly List<Entrega> _entregas = [];

    private Morador() { }

    public Morador(int ramal, int unidadeId, Pessoa pessoa)
    {
        Ramal = ramal;
        UnidadeId = unidadeId;
        Pessoa = pessoa;
    }

    public int Ramal { get; private set; }
    public int UnidadeId { get; private set; }
    public int PessoaId { get; private set; }

    // Propriedades de Navegação
    public Unidade Unidade { get; private set; }
    public Pessoa Pessoa { get; private set; }
    public IReadOnlyCollection<Entrega> Entregas => _entregas;

    public void Atualizar(int ramal, int unidadeId)
    {
        Ramal = ramal;
        UnidadeId = unidadeId;
    }
}
