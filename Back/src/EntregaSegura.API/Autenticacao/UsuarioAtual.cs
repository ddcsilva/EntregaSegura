using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Models;

namespace EntregaSegura.API.Autenticacao;

public class UsuarioAtual : IUsuarioAtual
{
    private DadosDeAcesso _dados;

    public int Id => Dados.UsuarioId;
    public PerfilUsuario Perfil => Dados.Perfil;
    public int? FuncionarioId => Dados.FuncionarioId;
    public int? CondominioId => Dados.CondominioId;
    public int? MoradorId => Dados.MoradorId;
    public int? UnidadeId => Dados.UnidadeId;
    public bool DeveTrocarSenha => Dados.DeveTrocarSenha;

    private DadosDeAcesso Dados =>
        _dados ?? throw new InvalidOperationException("Não há usuário autenticado nesta requisição.");

    public void Definir(DadosDeAcesso dados) => _dados = dados;
}
