using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Validations;
using FluentAssertions;

namespace EntregaSegura.Domain.Tests;

public class UnidadeTests
{
    private readonly UnidadeValidator _validator = new();

    [Theory]
    [InlineData(1, 1, 0, 1, nameof(Unidade.Bloco))]
    [InlineData(1, 1, 21, 1, nameof(Unidade.Bloco))]
    [InlineData(0, 1, 1, 1, nameof(Unidade.Numero))]
    [InlineData(11, 1, 1, 1, nameof(Unidade.Numero))]
    [InlineData(1, 0, 1, 1, nameof(Unidade.Andar))]
    [InlineData(1, 41, 1, 1, nameof(Unidade.Andar))]
    [InlineData(1, 1, 1, 0, nameof(Unidade.CondominioId))]
    public void Deve_Gerar_Erro_Quando_Valor_Estiver_Fora_Do_Intervalo(int numero, int andar, int bloco, int condominioId, string campo)
    {
        var resultado = _validator.Validate(new Unidade(numero, andar, bloco, condominioId));

        resultado.Errors.Should().ContainSingle(erro => erro.PropertyName == campo);
    }

    [Theory]
    [InlineData(1, 1, 1)]
    [InlineData(10, 40, 20)]
    public void Nao_Deve_Gerar_Erros_Quando_Dominio_For_Valido(int numero, int andar, int bloco)
    {
        _validator.Validate(new Unidade(numero, andar, bloco, condominioId: 1)).IsValid.Should().BeTrue();
    }
}
