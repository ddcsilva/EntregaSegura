using EntregaSegura.Domain.Validations.Helpers;
using FluentAssertions;

namespace EntregaSegura.Domain.Tests;

public class CNPJValidationTests
{
    [Theory]
    [InlineData("22.264.404/0001-25")]
    [InlineData("22264404000125")]
    [InlineData("12.ABC.345/01DE-35")]
    [InlineData("12abc34501de35")]
    public void Deve_Aceitar_CNPJ_Numerico_E_Alfanumerico(string cnpj)
    {
        CNPJValidation.ValidarCNPJ(cnpj).Should().BeTrue();
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("22.264.404/0001-26")]
    [InlineData("12.ABC.345/01DE-36")]
    [InlineData("12ABC34501DEAB")]
    [InlineData("00000000000000")]
    [InlineData("2226440400012")]
    [InlineData("22264404000125\n")]
    public void Deve_Recusar_CNPJ_Invalido(string cnpj)
    {
        CNPJValidation.ValidarCNPJ(cnpj).Should().BeFalse();
    }
}
