using EntregaSegura.Domain.Common;

namespace EntregaSegura.Domain.Entities;

public sealed class Pessoa : EntityBase
{
    private Pessoa() { }

    public Pessoa(string nome, string cpf, string telefone, string email)
    {
        Atualizar(nome, cpf, telefone, email);
    }

    public string Nome { get; private set; }
    public string Cpf { get; private set; }
    public string Telefone { get; private set; }
    public string Email { get; private set; }

    public void Atualizar(string nome, string cpf, string telefone, string email)
    {
        Nome = nome.Aparar();
        Cpf = cpf.RemoverMascara();
        Telefone = telefone.RemoverMascara();
        Email = email.NormalizarEmail();
    }
}
