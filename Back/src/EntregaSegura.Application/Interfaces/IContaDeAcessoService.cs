using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;

namespace EntregaSegura.Application.Interfaces;

/// <summary>
/// Regras de pessoa e usuário comuns a moradores e funcionários. Os métodos que alteram dados
/// não salvam: quem chama grava tudo junto, em uma única transação.
/// </summary>
public interface IContaDeAcessoService
{
    Task<bool> ValidarPessoaAsync(Pessoa pessoa);

    /// <returns>A senha provisória gerada.</returns>
    string CriarUsuario(Pessoa pessoa, PerfilUsuario perfil);
    Task AtualizarUsuarioAsync(Pessoa pessoa, PerfilUsuario perfil);

    /// <returns>A nova senha provisória, ou nulo se a pessoa não tiver usuário.</returns>
    Task<string> RedefinirSenhaAsync(Pessoa pessoa);

    /// <returns>O caminho da foto, para ser apagada depois que a remoção for salva.</returns>
    Task<string> RemoverPessoaEUsuarioAsync(Pessoa pessoa);

    Task<bool> EnviarDadosDeAcessoAsync(Pessoa pessoa, string senhaProvisoria);
}
