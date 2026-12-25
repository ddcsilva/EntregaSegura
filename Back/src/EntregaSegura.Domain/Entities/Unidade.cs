namespace EntregaSegura.Domain.Entities;

public sealed class Unidade : EntityBase
{
    private readonly List<Morador> _moradores = [];

    private Unidade() { }

    public Unidade(int numero, int andar, int bloco, int condominioId)
    {
        Atualizar(numero, andar, bloco, condominioId);
    }

    public int Numero { get; private set; }
    public int Andar { get; private set; }
    public int Bloco { get; private set; }
    public int CondominioId { get; private set; }

    public string Descricao => $"Unidade {Numero}, Bloco {Bloco}, {Andar}º andar";

    // Propriedades de Navegação
    public Condominio Condominio { get; private set; }
    public IReadOnlyCollection<Morador> Moradores => _moradores;

    public void Atualizar(int numero, int andar, int bloco, int condominioId)
    {
        Numero = numero;
        Andar = andar;
        Bloco = bloco;
        CondominioId = condominioId;
    }
}
