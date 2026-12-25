namespace EntregaSegura.Domain.Validations.Helpers;

public static class EstadoValidation
{
    private static readonly HashSet<string> EstadosBrasileiros =
    [
        "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO",
        "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI",
        "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"
    ];

    public static bool ValidarEstado(string estado)
    {
        return estado is not null && EstadosBrasileiros.Contains(estado);
    }
}
