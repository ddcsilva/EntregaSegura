namespace EntregaSegura.API.Configuracoes;

public class InicializacaoOptions
{
    public const string Secao = "Inicializacao";

    /// <summary>Cria ou atualiza o banco quando a API sobe.</summary>
    public bool AplicarMigrations { get; set; }

    /// <summary>Senha de todos os usuários fictícios. Só tem efeito em Development.</summary>
    public string SenhaDosDadosDeDemonstracao { get; set; }

    public AdministradorInicialOptions Administrador { get; set; } = new();
}

/// <summary>Primeiro administrador do sistema, criado apenas se ainda não existir nenhum.</summary>
public class AdministradorInicialOptions
{
    public string Login { get; set; }
    public string Email { get; set; }
    public string Senha { get; set; }

    public bool FoiConfigurado() => !string.IsNullOrWhiteSpace(Login) && !string.IsNullOrWhiteSpace(Senha);
}
