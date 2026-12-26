using EntregaSegura.Application.DTOs;

namespace EntregaSegura.Application.Interfaces;

public interface IMoradorService
{
    Task<IEnumerable<MoradorDTO>> ObterTodosAsync();
    Task<IEnumerable<MoradorResumoDTO>> ObterResumoAsync(int? condominioId = null);
    Task<MoradorDTO> ObterPorIdAsync(int id);

    /// <returns>O registro salvo, ou nulo se houver erros no notificador.</returns>
    Task<MoradorDTO> AdicionarAsync(MoradorDTO moradorDTO);
    Task<MoradorDTO> AtualizarAsync(int id, MoradorDTO moradorDTO);
    Task<bool> RemoverAsync(int id);

    /// <summary>Gera uma nova senha provisória e a envia por e-mail.</summary>
    Task<bool> ReenviarAcessoAsync(int id);
}
