namespace EntregaSegura.API.Configuracoes;

/// <summary>
/// Facilidades para os testes de ponta a ponta. Só funcionam em Development: em qualquer outro ambiente,
/// a API se recusa a iniciar se alguma estiver ligada.
/// </summary>
public class ModoDeTesteOptions
{
    public const string Secao = "ModoDeTeste";

    /// <summary>Descarta os e-mails, sem enviá-los nem escrevê-los no log.</summary>
    public bool EmailDesligado { get; set; }

    /// <summary>Senha provisória de todos os novos usuários, no lugar da aleatória.</summary>
    public string SenhaProvisoria { get; set; }

    public bool EstaLigado() => EmailDesligado || TemSenhaProvisoria();

    public bool TemSenhaProvisoria() => !string.IsNullOrEmpty(SenhaProvisoria);
}
