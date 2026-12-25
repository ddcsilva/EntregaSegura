using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Models;

namespace EntregaSegura.Domain.Interfaces;

public interface IUsuarioRepository : IRepositoryBase<Usuario>
{
    Task<Usuario> ObterPorLoginAsync(string login);
    Task<Usuario> ObterComPessoaAsync(int id);
    Task<Usuario> ObterPorPessoaAsync(int pessoaId);
    Task<DadosDeAcesso> ObterDadosDeAcessoAsync(int usuarioId);
    Task<ContextoDoUsuario> ObterContextoDoUsuarioAsync(int usuarioId);
}
