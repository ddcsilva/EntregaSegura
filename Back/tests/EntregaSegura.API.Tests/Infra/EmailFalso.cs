using System.Text.RegularExpressions;
using EntregaSegura.Application.Interfaces;

namespace EntregaSegura.API.Tests.Infra;

public partial class EmailFalso : IEmailService
{
    private readonly List<(string Para, string Assunto, string Mensagem)> _enviados = [];

    public bool Falhar { get; set; }
    public IReadOnlyList<(string Para, string Assunto, string Mensagem)> Enviados => _enviados;

    public Task<bool> EnviarEmailAsync(string email, string assunto, string mensagem)
    {
        if (!Falhar) _enviados.Add((email, assunto, mensagem));

        return Task.FromResult(!Falhar);
    }

    public string ObterSenhaEnviadaPara(string email)
    {
        var mensagem = _enviados.Last(e => e.Para == email).Mensagem;
        return SenhaProvisoria().Match(mensagem).Groups[1].Value;
    }

    [GeneratedRegex(@"Senha provisória: (\S+)")]
    private static partial Regex SenhaProvisoria();
}
