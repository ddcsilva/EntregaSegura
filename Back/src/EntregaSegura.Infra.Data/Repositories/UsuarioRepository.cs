using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Models;
using EntregaSegura.Infra.Data.Contexts;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.Infra.Data.Repositories;

public class UsuarioRepository : RepositoryBase<Usuario>, IUsuarioRepository
{
    public UsuarioRepository(EntregaSeguraContext context) : base(context) { }

    public Task<Usuario> ObterPorLoginAsync(string login)
    {
        return _dbSet.Include(u => u.Pessoa).FirstOrDefaultAsync(u => u.Login == login);
    }

    public Task<Usuario> ObterComPessoaAsync(int id)
    {
        return _dbSet.Include(u => u.Pessoa).FirstOrDefaultAsync(u => u.Id == id);
    }

    public Task<Usuario> ObterPorPessoaAsync(int pessoaId)
    {
        return _dbSet.FirstOrDefaultAsync(u => u.PessoaId == pessoaId);
    }

    public Task<DadosDeAcesso> ObterDadosDeAcessoAsync(int usuarioId)
    {
        var consulta =
            from usuario in _context.Usuarios
            where usuario.Id == usuarioId
            from funcionario in _context.Funcionarios.Where(f => f.PessoaId == usuario.PessoaId).DefaultIfEmpty()
            from morador in _context.Moradores.Where(m => m.PessoaId == usuario.PessoaId).DefaultIfEmpty()
            select new DadosDeAcesso
            {
                UsuarioId = usuario.Id,
                Perfil = usuario.Perfil,
                SeloDeSeguranca = usuario.SeloDeSeguranca,
                DeveTrocarSenha = usuario.DeveTrocarSenha,
                FuncionarioId = funcionario == null ? null : funcionario.Id,
                DataDemissao = funcionario == null ? null : funcionario.DataDemissao,
                CondominioId = funcionario != null
                    ? funcionario.CondominioId
                    : morador != null ? morador.Unidade.CondominioId : null,
                MoradorId = morador == null ? null : morador.Id,
                UnidadeId = morador == null ? null : morador.UnidadeId
            };

        return consulta.AsNoTracking().FirstOrDefaultAsync();
    }

    public Task<ContextoDoUsuario> ObterContextoDoUsuarioAsync(int usuarioId)
    {
        var consulta =
            from usuario in _context.Usuarios
            where usuario.Id == usuarioId
            from funcionario in _context.Funcionarios.Where(f => f.PessoaId == usuario.PessoaId).DefaultIfEmpty()
            from morador in _context.Moradores.Where(m => m.PessoaId == usuario.PessoaId).DefaultIfEmpty()
            select new ContextoDoUsuario
            {
                Nome = usuario.Pessoa.Nome,
                Email = usuario.Pessoa.Email,
                Telefone = usuario.Pessoa.Telefone,
                Perfil = usuario.Perfil,
                Foto = usuario.Foto,
                DeveTrocarSenha = usuario.DeveTrocarSenha,
                CondominioId = funcionario != null
                    ? funcionario.CondominioId
                    : morador != null ? morador.Unidade.CondominioId : null,
                NomeCondominio = funcionario != null
                    ? funcionario.Condominio.Nome
                    : morador != null ? morador.Unidade.Condominio.Nome : null,
                DescricaoUnidade = morador == null
                    ? null
                    : $"Unidade {morador.Unidade.Numero}, Bloco {morador.Unidade.Bloco}, {morador.Unidade.Andar}º andar",
                Ramal = morador == null ? null : morador.Ramal,
                Cargo = funcionario == null ? null : funcionario.Cargo,
                DataAdmissao = funcionario == null ? null : funcionario.DataAdmissao
            };

        return consulta.AsNoTracking().FirstOrDefaultAsync();
    }
}
