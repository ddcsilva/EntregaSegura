namespace EntregaSegura.Domain.Entities;

public sealed class Transportadora : Empresa
{
    private readonly List<Entrega> _entregas = [];

    private Transportadora() { }

    public Transportadora(string nome, string cnpj, string telefone, string email)
        : base(nome, cnpj, telefone, email) { }

    // Propriedade de Navegação
    public IReadOnlyCollection<Entrega> Entregas => _entregas;

    public void Atualizar(string nome, string cnpj, string telefone, string email)
    {
        DefinirDadosDaEmpresa(nome, cnpj, telefone, email);
    }
}
