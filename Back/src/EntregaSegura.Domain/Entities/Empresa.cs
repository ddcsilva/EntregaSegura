using EntregaSegura.Domain.Common;

namespace EntregaSegura.Domain.Entities;

public abstract class Empresa : EntityBase
{
    protected Empresa() { }

    protected Empresa(string nome, string cnpj, string telefone, string email)
    {
        DefinirDadosDaEmpresa(nome, cnpj, telefone, email);
    }

    public string Nome { get; private set; }
    public string Cnpj { get; private set; }
    public string Telefone { get; private set; }
    public string Email { get; private set; }

    protected void DefinirDadosDaEmpresa(string nome, string cnpj, string telefone, string email)
    {
        Nome = nome.Aparar();
        Cnpj = cnpj.RemoverMascara()?.ToUpperInvariant();
        Telefone = telefone.RemoverMascara();
        Email = email.NormalizarEmail();
    }
}
