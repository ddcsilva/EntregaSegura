using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Validations;
using FluentAssertions;

namespace EntregaSegura.Domain.Tests;

public class PessoaTests
{
    private readonly PessoaValidator _validator = new();

    [Theory]
    [InlineData(null)]
    [InlineData("a")]
    [InlineData("   ")]
    public void Deve_Gerar_Erro_Quando_Nome_For_Nulo_Ou_Curto(string nome)
    {
        DeveGerarErro(new Pessoa(nome, "529.982.247-25", "(11) 92345-6789", "pessoa@exemplo.com.br"), nameof(Pessoa.Nome));
    }

    [Fact]
    public void Deve_Gerar_Erro_Quando_Nome_For_Muito_Longo()
    {
        DeveGerarErro(new Pessoa(new string('a', 101), "529.982.247-25", "(11) 92345-6789", "pessoa@exemplo.com.br"), nameof(Pessoa.Nome));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("123")]
    [InlineData("529.982.247-26")]
    [InlineData("111.111.111-11")]
    [InlineData("000.000.000-00")]
    [InlineData("529982247-2A")]
    public void Deve_Gerar_Erro_Quando_CPF_For_Invalido(string cpf)
    {
        DeveGerarErro(new Pessoa("Pessoa", cpf, "(11) 92345-6789", "pessoa@exemplo.com.br"), nameof(Pessoa.Cpf));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("123")]
    [InlineData("(01) 2345-6789")]
    public void Deve_Gerar_Erro_Quando_Telefone_For_Invalido(string telefone)
    {
        DeveGerarErro(new Pessoa("Pessoa", "529.982.247-25", telefone, "pessoa@exemplo.com.br"), nameof(Pessoa.Telefone));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("invalido")]
    public void Deve_Gerar_Erro_Quando_Email_For_Invalido(string email)
    {
        DeveGerarErro(new Pessoa("Pessoa", "529.982.247-25", "(11) 92345-6789", email), nameof(Pessoa.Email));
    }

    [Fact]
    public void Deve_Normalizar_Os_Dados_E_Ser_Valida()
    {
        var pessoa = new Pessoa("  Ana Souza ", "529.982.247-25", "(11) 92345-6789", " Ana@Exemplo.com.BR ");

        pessoa.Nome.Should().Be("Ana Souza");
        pessoa.Cpf.Should().Be("52998224725");
        pessoa.Telefone.Should().Be("11923456789");
        pessoa.Email.Should().Be("ana@exemplo.com.br");
        _validator.Validate(pessoa).IsValid.Should().BeTrue();
    }

    private void DeveGerarErro(Pessoa pessoa, string campo)
    {
        _validator.Validate(pessoa).Errors.Should().Contain(erro => erro.PropertyName == campo);
    }
}
