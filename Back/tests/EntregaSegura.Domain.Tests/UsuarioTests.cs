using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Models;
using EntregaSegura.Domain.Validations;
using FluentAssertions;

namespace EntregaSegura.Domain.Tests;

public class UsuarioTests
{
    [Fact]
    public void Novo_Usuario_Deve_Trocar_A_Senha_No_Primeiro_Acesso()
    {
        Criar().DeveTrocarSenha.Should().BeTrue();
    }

    [Fact]
    public void Trocar_A_Senha_Deve_Invalidar_Os_Tokens_Anteriores()
    {
        var usuario = Criar();
        var seloAnterior = usuario.SeloDeSeguranca;

        usuario.AlterarSenha("novo-hash");

        usuario.DeveTrocarSenha.Should().BeFalse();
        usuario.SeloDeSeguranca.Should().NotBe(seloAnterior);
    }

    [Theory]
    [InlineData("outro@exemplo.com.br", PerfilUsuario.Funcionario)]
    [InlineData("usuario@exemplo.com.br", PerfilUsuario.Sindico)]
    public void Mudar_Login_Ou_Perfil_Deve_Invalidar_Os_Tokens_Anteriores(string login, PerfilUsuario perfil)
    {
        var usuario = Criar();
        var seloAnterior = usuario.SeloDeSeguranca;

        usuario.AtualizarAcesso(login, perfil);

        usuario.SeloDeSeguranca.Should().NotBe(seloAnterior);
    }

    [Fact]
    public void Salvar_Sem_Mudar_O_Acesso_Deve_Manter_A_Sessao()
    {
        var usuario = Criar();
        var selo = usuario.SeloDeSeguranca;

        usuario.AtualizarAcesso("Usuario@Exemplo.com.br", PerfilUsuario.Funcionario);

        usuario.SeloDeSeguranca.Should().Be(selo);
    }

    [Theory]
    [InlineData(null, true)]
    [InlineData(-1, false)]
    [InlineData(0, false)]
    [InlineData(1, true)]
    public void Acesso_Deve_Terminar_Na_Data_De_Demissao(int? diasAteADemissao, bool esperado)
    {
        var hoje = new DateOnly(2026, 8, 10);
        var dados = new DadosDeAcesso { DataDemissao = diasAteADemissao is { } dias ? hoje.AddDays(dias) : null };

        dados.EstaAtivo(hoje).Should().Be(esperado);
    }

    [Theory]
    [InlineData("Senha@123", true)]
    [InlineData("Curta@1", false)]
    [InlineData("senha@123", false)]
    [InlineData("SENHA@123", false)]
    [InlineData("Senha@abc", false)]
    [InlineData("Senha1234", false)]
    public void Senha_Deve_Atender_A_Todas_As_Regras(string senha, bool esperado)
    {
        new SenhaValidator().Validate(senha).IsValid.Should().Be(esperado);
    }

    private static Usuario Criar()
    {
        var pessoa = new Pessoa("Usuário", "529.982.247-25", "(11) 92345-6789", "usuario@exemplo.com.br");
        return new Usuario(pessoa.Email, "hash", PerfilUsuario.Funcionario, pessoa);
    }
}
