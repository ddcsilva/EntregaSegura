using EntregaSegura.Application.Helpers;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Validations;

namespace EntregaSegura.Application.Services;

public class ContaDeAcessoService : BaseService, IContaDeAcessoService
{
    private readonly IPessoaRepository _pessoaRepository;
    private readonly IUsuarioRepository _usuarioRepository;
    private readonly IHashDeSenha _hashDeSenha;
    private readonly IGeradorDeSenha _geradorDeSenha;
    private readonly IEmailService _emailService;

    public ContaDeAcessoService(IPessoaRepository pessoaRepository,
                                IUsuarioRepository usuarioRepository,
                                IHashDeSenha hashDeSenha,
                                IGeradorDeSenha geradorDeSenha,
                                IEmailService emailService,
                                INotificadorErros notificador) : base(notificador)
    {
        _pessoaRepository = pessoaRepository;
        _usuarioRepository = usuarioRepository;
        _hashDeSenha = hashDeSenha;
        _geradorDeSenha = geradorDeSenha;
        _emailService = emailService;
    }

    public async Task<bool> ValidarPessoaAsync(Pessoa pessoa)
    {
        if (!ExecutarValidacao(new PessoaValidator(), pessoa)) return false;

        if (await _pessoaRepository.ExisteAsync(p => p.Cpf == pessoa.Cpf && p.Id != pessoa.Id))
        {
            Notificar("Já existe uma pessoa cadastrada com este CPF.", TipoErro.Conflito);
            return false;
        }

        if (await _pessoaRepository.ExisteAsync(p => p.Email == pessoa.Email && p.Id != pessoa.Id))
        {
            Notificar("Já existe uma pessoa cadastrada com este e-mail.", TipoErro.Conflito);
            return false;
        }

        if (await _pessoaRepository.ExisteAsync(p => p.Telefone == pessoa.Telefone && p.Id != pessoa.Id))
        {
            Notificar("Já existe uma pessoa cadastrada com este telefone.", TipoErro.Conflito);
            return false;
        }

        return true;
    }

    public string CriarUsuario(Pessoa pessoa, PerfilUsuario perfil)
    {
        var senhaProvisoria = _geradorDeSenha.Gerar();

        _usuarioRepository.Adicionar(new Usuario(pessoa.Email, _hashDeSenha.Gerar(senhaProvisoria), perfil, pessoa));

        return senhaProvisoria;
    }

    public async Task AtualizarUsuarioAsync(Pessoa pessoa, PerfilUsuario perfil)
    {
        var usuario = await _usuarioRepository.ObterPorPessoaAsync(pessoa.Id);
        usuario?.AtualizarAcesso(pessoa.Email, perfil);
    }

    public async Task<string> RedefinirSenhaAsync(Pessoa pessoa)
    {
        var usuario = await _usuarioRepository.ObterPorPessoaAsync(pessoa.Id);

        if (usuario is null)
        {
            Notificar("Esta pessoa não possui usuário de acesso.", TipoErro.NaoEncontrado);
            return null;
        }

        var senhaProvisoria = _geradorDeSenha.Gerar();
        usuario.DefinirSenhaProvisoria(_hashDeSenha.Gerar(senhaProvisoria));

        return senhaProvisoria;
    }

    public async Task<string> RemoverPessoaEUsuarioAsync(Pessoa pessoa)
    {
        var usuario = await _usuarioRepository.ObterPorPessoaAsync(pessoa.Id);

        if (usuario is not null) _usuarioRepository.Remover(usuario);

        _pessoaRepository.Remover(pessoa);

        return usuario?.Foto;
    }

    public Task<bool> EnviarDadosDeAcessoAsync(Pessoa pessoa, string senhaProvisoria)
    {
        var (assunto, mensagem) = MensagensDeEmail.DadosDeAcesso(pessoa, senhaProvisoria);
        return _emailService.EnviarEmailAsync(pessoa.Email, assunto, mensagem);
    }
}
