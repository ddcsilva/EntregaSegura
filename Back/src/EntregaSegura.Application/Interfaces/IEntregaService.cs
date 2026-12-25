using EntregaSegura.Application.DTOs;

namespace EntregaSegura.Application.Interfaces;

public interface IEntregaService
{
    Task<IEnumerable<EntregaDTO>> ObterTodasAsync();
    Task<EntregaDTO> ObterPorIdAsync(int id);

    /// <returns>O registro salvo, ou nulo se houver erros no notificador.</returns>
    Task<EntregaDTO> AdicionarAsync(EntregaDTO entregaDTO);
    Task<EntregaDTO> AtualizarAsync(int id, EntregaDTO entregaDTO);
    Task<bool> RemoverAsync(int id);

    Task<bool> NotificarAsync(int id);
    Task<bool> ConfirmarRetiradaAsync(int id, ConfirmarRetiradaDTO dados = null);
}
