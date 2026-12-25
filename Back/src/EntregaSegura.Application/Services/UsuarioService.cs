using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Helpers;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Application.Mappings;
using EntregaSegura.Domain.Common;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Validations;

namespace EntregaSegura.Application.Services;

public class UsuarioService : BaseService, IUsuarioService
{
    private static string _hashFicticio;

    private readonly IUsuarioRepository _usuarioRepository;
    private readonly IHashDeSenha _hashDeSenha;
    private readonly IGeradorDeToken _geradorDeToken;
    private readonly IArmazenamentoDeFotos _armazenamentoDeFotos;
    private readonly IUsuarioAtual _usuarioAtual;
    private readonly TimeProvider _relogio;

    public UsuarioService(IUsuarioRepository usuarioRepository,
                          IHashDeSenha hashDeSenha,
                          IGeradorDeToken geradorDeToken,
                          IArmazenamentoDeFotos armazenamentoDeFotos,
                          IUsuarioAtual usuarioAtual,
                          TimeProvider relogio,
                          INotificadorErros notificador) : base(notificador)
    {
        _usuarioRepository = usuarioRepository;
        _hashDeSenha = hashDeSenha;
        _geradorDeToken = geradorDeToken;
        _armazenamentoDeFotos = armazenamentoDeFotos;
        _usuarioAtual = usuarioAtual;
        _relogio = relogio;
    }

    public async Task<TokenDTO> AutenticarAsync(CredenciaisDTO dto)
    {
        var usuario = await _usuarioRepository.ObterPorLoginAsync(dto.Login.NormalizarEmail());

        // Sem usuário, verifica um hash qualquer: o tempo de resposta não pode revelar quais logins existem
        var hash = usuario?.Senha ?? (_hashFicticio ??= _hashDeSenha.Gerar(Guid.NewGuid().ToString()));
        var senhaCorreta = _hashDeSenha.Verificar(hash, dto.Senha, out var precisaAtualizarHash);

        if (usuario is null || !senhaCorreta)
        {
            Notificar("Usuário ou senha inválidos.", TipoErro.NaoAutenticado);
            return null;
        }

        var dadosDeAcesso = await _usuarioRepository.ObterDadosDeAcessoAsync(usuario.Id);

        if (!dadosDeAcesso.EstaAtivo(_relogio.ObterDataDeHoje()))
        {
            Notificar("Seu acesso foi encerrado. Procure a administração do condomínio.", TipoErro.NaoAutenticado);
            return null;
        }

        if (precisaAtualizarHash)
        {
            usuario.AtualizarHashDaSenha(_hashDeSenha.Gerar(dto.Senha));
            await _usuarioRepository.SalvarAlteracoesAsync();
        }

        return new TokenDTO { Token = _geradorDeToken.Gerar(usuario) };
    }

    public async Task<UsuarioLogadoDTO> ObterUsuarioLogadoAsync()
    {
        var usuario = await _usuarioRepository.ObterComPessoaAsync(_usuarioAtual.Id);
        return usuario.ParaDTO();
    }

    public async Task<TokenDTO> AlterarSenhaAsync(AlterarSenhaDTO dto)
    {
        var usuario = await _usuarioRepository.ObterComPessoaAsync(_usuarioAtual.Id);

        if (!_hashDeSenha.Verificar(usuario.Senha, dto.SenhaAtual, out _))
        {
            Notificar("A senha atual está incorreta.");
            return null;
        }

        if (!ExecutarValidacao(new SenhaValidator(), dto.NovaSenha)) return null;

        if (dto.NovaSenha == dto.SenhaAtual)
        {
            Notificar("A nova senha deve ser diferente da atual.");
            return null;
        }

        usuario.AlterarSenha(_hashDeSenha.Gerar(dto.NovaSenha));
        await _usuarioRepository.SalvarAlteracoesAsync();

        return new TokenDTO { Token = _geradorDeToken.Gerar(usuario) };
    }

    public async Task<string> AtualizarFotoAsync(Stream conteudo)
    {
        var inicioDoArquivo = new byte[IdentificadorDeImagem.BytesNecessarios];
        var bytesLidos = await conteudo.ReadAtLeastAsync(inicioDoArquivo, inicioDoArquivo.Length, throwOnEndOfStream: false);
        conteudo.Position = 0;

        var extensao = IdentificadorDeImagem.ObterExtensao(inicioDoArquivo.AsSpan(0, bytesLidos));

        if (extensao is null)
        {
            Notificar("Envie uma imagem no formato JPEG, PNG ou WebP.");
            return null;
        }

        var usuario = await _usuarioRepository.ObterComPessoaAsync(_usuarioAtual.Id);
        var fotoAnterior = usuario.Foto;

        usuario.AtualizarFoto(await _armazenamentoDeFotos.SalvarAsync(conteudo, extensao));
        await _usuarioRepository.SalvarAlteracoesAsync();

        _armazenamentoDeFotos.Remover(fotoAnterior);

        return usuario.Foto;
    }
}
