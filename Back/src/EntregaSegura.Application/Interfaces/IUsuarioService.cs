using EntregaSegura.Application.DTOs;

namespace EntregaSegura.Application.Interfaces;

public interface IUsuarioService
{
    Task<TokenDTO> AutenticarAsync(CredenciaisDTO credenciaisDTO);
    Task<UsuarioLogadoDTO> ObterUsuarioLogadoAsync();

    /// <returns>Um novo token, porque a troca de senha invalida os anteriores.</returns>
    Task<TokenDTO> AlterarSenhaAsync(AlterarSenhaDTO alterarSenhaDTO);

    /// <returns>O caminho da nova foto, ou nulo se houver erros no notificador.</returns>
    Task<string> AtualizarFotoAsync(Stream conteudo);
    Task RemoverFotoAsync();
    Task SolicitarRecuperacaoDeSenhaAsync(EsqueciSenhaDTO dto);
}
