using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Domain.Entities;

public sealed class Funcionario : EntityBase
{
    private readonly List<Entrega> _entregas = [];

    private Funcionario() { }

    public Funcionario(CargoFuncionario cargo, DateOnly dataAdmissao, DateOnly? dataDemissao, int condominioId, Pessoa pessoa)
    {
        Atualizar(cargo, dataAdmissao, dataDemissao, condominioId);
        Pessoa = pessoa;
    }

    public DateOnly DataAdmissao { get; private set; }
    public DateOnly? DataDemissao { get; private set; }
    public CargoFuncionario Cargo { get; private set; }
    public int CondominioId { get; private set; }
    public int PessoaId { get; private set; }

    public PerfilUsuario PerfilDeAcesso =>
        Cargo == CargoFuncionario.Sindico ? PerfilUsuario.Sindico : PerfilUsuario.Funcionario;

    // Propriedades de Navegação
    public Condominio Condominio { get; private set; }
    public Pessoa Pessoa { get; private set; }
    public IReadOnlyCollection<Entrega> Entregas => _entregas;

    public void Atualizar(CargoFuncionario cargo, DateOnly dataAdmissao, DateOnly? dataDemissao, int condominioId)
    {
        Cargo = cargo;
        DataAdmissao = dataAdmissao;
        DataDemissao = dataDemissao;
        CondominioId = condominioId;
    }
}
