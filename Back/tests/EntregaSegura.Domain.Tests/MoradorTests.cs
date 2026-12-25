using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Validations;
using FluentAssertions;

namespace EntregaSegura.Domain.Tests;

public class MoradorTests
{
    private readonly MoradorValidator _validator = new();

    [Theory]
    [InlineData(0)]
    [InlineData(10000)]
    public void Deve_Gerar_Erro_Quando_Ramal_Estiver_Fora_Do_Intervalo(int ramal)
    {
        var resultado = _validator.Validate(new Morador(ramal, unidadeId: 1, CriarPessoa()));

        resultado.Errors.Should().ContainSingle(erro => erro.PropertyName == nameof(Morador.Ramal))
            .Which.ErrorMessage.Should().Contain("entre 1 e 9999");
    }

    [Fact]
    public void Deve_Gerar_Erro_Quando_Unidade_Nao_For_Informada()
    {
        var resultado = _validator.Validate(new Morador(123, unidadeId: 0, CriarPessoa()));

        resultado.Errors.Should().Contain(erro => erro.PropertyName == nameof(Morador.UnidadeId));
    }

    [Fact]
    public void Nao_Deve_Gerar_Erros_Quando_Dominio_For_Valido()
    {
        _validator.Validate(new Morador(123, unidadeId: 1, CriarPessoa())).IsValid.Should().BeTrue();
    }

    private static Pessoa CriarPessoa() => new("Morador", "529.982.247-25", "(11) 92345-6789", "morador@exemplo.com.br");
}
