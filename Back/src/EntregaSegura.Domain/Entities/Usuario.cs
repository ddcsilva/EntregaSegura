using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Domain.Entities;

public sealed class Usuario : EntityBase
{
    private Usuario() { }

    /// <summary>Cria a conta com senha provisória, que deve ser trocada no primeiro acesso.</summary>
    public Usuario(string login, string hashSenhaProvisoria, PerfilUsuario perfil, Pessoa pessoa)
    {
        Login = login.NormalizarEmail();
        Perfil = perfil;
        Pessoa = pessoa;
        DefinirSenhaProvisoria(hashSenhaProvisoria);
    }

    public string Login { get; private set; }

    /// <summary>Hash da senha.</summary>
    public string Senha { get; private set; }

    public bool DeveTrocarSenha { get; private set; }

    /// <summary>Muda quando senha, login ou perfil mudam, o que invalida os tokens já emitidos.</summary>
    public string SeloDeSeguranca { get; private set; }

    public string Foto { get; private set; }
    public PerfilUsuario Perfil { get; private set; }
    public int PessoaId { get; private set; }

    // Propriedade de Navegação
    public Pessoa Pessoa { get; private set; }

    public void DefinirSenhaProvisoria(string hashSenha)
    {
        Senha = hashSenha;
        DeveTrocarSenha = true;
        RenovarSelo();
    }

    public void AlterarSenha(string hashSenha)
    {
        Senha = hashSenha;
        DeveTrocarSenha = false;
        RenovarSelo();
    }

    /// <summary>Troca só o formato do hash; a senha é a mesma e os tokens continuam válidos.</summary>
    public void AtualizarHashDaSenha(string hashSenha)
    {
        Senha = hashSenha;
    }

    public void AtualizarAcesso(string login, PerfilUsuario perfil)
    {
        var novoLogin = login.NormalizarEmail();

        if (Login == novoLogin && Perfil == perfil) return;

        Login = novoLogin;
        Perfil = perfil;
        RenovarSelo();
    }

    public void AtualizarFoto(string caminhoFoto)
    {
        Foto = caminhoFoto;
    }

    private void RenovarSelo()
    {
        SeloDeSeguranca = Guid.NewGuid().ToString("N");
    }
}
