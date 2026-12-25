using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Application.Interfaces;

public interface IGeradorDeToken
{
    string Gerar(Usuario usuario);
}
