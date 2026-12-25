using EntregaSegura.Application.Helpers;
using EntregaSegura.Domain.Validations;
using FluentAssertions;

namespace EntregaSegura.Application.Tests;

public class HelpersTests
{
    [Fact]
    public void Senhas_Geradas_Devem_Ser_Diferentes_E_Atender_As_Regras()
    {
        var gerador = new GeradorDeSenha();
        var validador = new SenhaValidator();
        var senhas = Enumerable.Range(0, 500).Select(_ => gerador.Gerar()).ToList();

        senhas.Should().OnlyHaveUniqueItems();
        senhas.Should().OnlyContain(senha => validador.Validate(senha).IsValid);
    }

    [Theory]
    [InlineData("FFD8FFE000104A4649460001", ".jpg")]
    [InlineData("89504E470D0A1A0A0000000D", ".png")]
    [InlineData("524946460000000057454250", ".webp")]
    [InlineData("524946460000000057415645", null)]
    [InlineData("3C68746D6C3E3C7363726970", null)]
    [InlineData("474946383961010001000000", null)]
    [InlineData("FFD8", null)]
    [InlineData("", null)]
    public void Imagem_Deve_Ser_Identificada_Pelo_Conteudo(string bytes, string extensaoEsperada)
    {
        IdentificadorDeImagem.ObterExtensao(Convert.FromHexString(bytes)).Should().Be(extensaoEsperada);
    }
}
