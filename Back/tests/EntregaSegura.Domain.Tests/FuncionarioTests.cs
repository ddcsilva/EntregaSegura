using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Validations;
using FluentAssertions;

namespace EntregaSegura.Domain.Tests;

public class FuncionarioTests
{
    private static readonly DateOnly Hoje = new(2026, 8, 10);
    private readonly FuncionarioValidator _validator = new(Hoje);

    [Fact]
    public void Deve_Aceitar_Admissao_E_Demissao_Na_Data_De_Hoje()
    {
        _validator.Validate(Criar(CargoFuncionario.Porteiro, Hoje, Hoje)).IsValid.Should().BeTrue();
    }

    [Fact]
    public void Deve_Gerar_Erro_Quando_Admissao_For_Futura()
    {
        DeveGerarErro(Criar(CargoFuncionario.Porteiro, Hoje.AddDays(1)), nameof(Funcionario.DataAdmissao));
    }

    [Fact]
    public void Deve_Gerar_Erro_Quando_Admissao_Nao_For_Informada()
    {
        DeveGerarErro(Criar(CargoFuncionario.Porteiro, default), nameof(Funcionario.DataAdmissao));
    }

    [Fact]
    public void Deve_Gerar_Erro_Quando_Demissao_For_Anterior_A_Admissao()
    {
        DeveGerarErro(Criar(CargoFuncionario.Porteiro, Hoje, Hoje.AddDays(-1)), nameof(Funcionario.DataDemissao));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(99)]
    public void Deve_Gerar_Erro_Quando_Cargo_Nao_Existir(int cargo)
    {
        DeveGerarErro(Criar((CargoFuncionario)cargo, Hoje), nameof(Funcionario.Cargo));
    }

    [Theory]
    [InlineData(CargoFuncionario.Sindico, PerfilUsuario.Sindico)]
    [InlineData(CargoFuncionario.Porteiro, PerfilUsuario.Funcionario)]
    [InlineData(CargoFuncionario.Zelador, PerfilUsuario.Funcionario)]
    public void Perfil_De_Acesso_Deve_Seguir_O_Cargo(CargoFuncionario cargo, PerfilUsuario esperado)
    {
        Criar(cargo, Hoje).PerfilDeAcesso.Should().Be(esperado);
    }

    private void DeveGerarErro(Funcionario funcionario, string campo)
    {
        _validator.Validate(funcionario).Errors.Should().Contain(erro => erro.PropertyName == campo);
    }

    private static Funcionario Criar(CargoFuncionario cargo, DateOnly admissao, DateOnly? demissao = null)
    {
        var pessoa = new Pessoa("Funcionário", "529.982.247-25", "(11) 92345-6789", "funcionario@exemplo.com.br");
        return new Funcionario(cargo, admissao, demissao, condominioId: 1, pessoa);
    }
}
