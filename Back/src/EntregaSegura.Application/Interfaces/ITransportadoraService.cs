using EntregaSegura.Application.DTOs;

namespace EntregaSegura.Application.Interfaces;

public interface ITransportadoraService
{
    Task<IEnumerable<TransportadoraDTO>> ObterTodasAsync();
    Task<TransportadoraDTO> ObterPorIdAsync(int id);

    /// <returns>O registro salvo, ou nulo se houver erros no notificador.</returns>
    Task<TransportadoraDTO> AdicionarAsync(TransportadoraDTO transportadoraDTO);
    Task<TransportadoraDTO> AtualizarAsync(int id, TransportadoraDTO transportadoraDTO);
    Task<bool> RemoverAsync(int id);
}
