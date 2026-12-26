using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Infra.Data.Contexts;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace EntregaSegura.Infra.Data.Inicializacao;

public class InicializadorDeBanco
{
    private readonly EntregaSeguraContext _context;
    private readonly IHashDeSenha _hashDeSenha;
    private readonly ILogger<InicializadorDeBanco> _logger;

    public InicializadorDeBanco(EntregaSeguraContext context, IHashDeSenha hashDeSenha, ILogger<InicializadorDeBanco> logger)
    {
        _context = context;
        _hashDeSenha = hashDeSenha;
        _logger = logger;
    }

    public Task AplicarMigrationsAsync()
    {
        return _context.Database.MigrateAsync();
    }

    /// <summary>Cria o primeiro administrador. Não faz nada se já existir algum.</summary>
    public async Task CriarAdministradorInicialAsync(string login, string email, string senhaProvisoria)
    {
        if (await _context.Usuarios.AnyAsync(u => u.Perfil == PerfilUsuario.Administrador)) return;

        _context.Usuarios.Add(CriarAdministrador(login, email, _hashDeSenha.Gerar(senhaProvisoria)));
        await _context.SaveChangesAsync();

        _logger.LogInformation("Administrador inicial criado. A senha deve ser trocada no primeiro acesso.");
    }

    /// <summary>
    /// Popula um banco vazio com dados fictícios. A senha é conhecida e não é provisória:
    /// use somente em desenvolvimento.
    /// </summary>
    public async Task PopularDadosDeDemonstracaoAsync(string senha, DateOnly hoje)
    {
        if (await _context.Usuarios.AnyAsync()) return;

        await DadosDeDemonstracao.InserirAsync(_context, _hashDeSenha.Gerar(senha), hoje);

        _logger.LogInformation("Dados de demonstração criados.");
    }

    public async Task AmpliarDemonstracaoAsync(string senha, DateOnly hoje, DateTime agoraUtc)
    {
        await using var transacao = await _context.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        if (await _context.Condominios.AnyAsync(c => c.Cnpj == DadosDeDemonstracao.CnpjMirante))
        {
            _logger.LogInformation("A demonstração ampliada já está instalada.");
            return;
        }

        await DadosDeDemonstracao.AmpliarAsync(_context, _hashDeSenha.Gerar(senha), hoje, agoraUtc);
        await transacao.CommitAsync();
        _logger.LogInformation("Demonstração ampliada com sucesso.");
    }

    internal static Usuario CriarAdministrador(string login, string email, string hashSenha)
    {
        // O administrador não é morador nem funcionário; os documentos são apenas preenchimento obrigatório
        var pessoa = new Pessoa("Administrador", "00000000000", "0000000000", email);
        return new Usuario(login, hashSenha, PerfilUsuario.Administrador, pessoa);
    }
}
