using EntregaSegura.Application.Interfaces;

namespace EntregaSegura.API.Services;

/// <summary>
/// Entrega sempre a mesma senha provisória.
/// Registrado somente com <c>ModoDeTeste:SenhaProvisoria</c>, em Development.
/// </summary>
public class SenhaProvisoriaFixa : IGeradorDeSenha
{
    private readonly string _senha;

    public SenhaProvisoriaFixa(string senha)
    {
        _senha = senha;
    }

    public string Gerar() => _senha;
}
