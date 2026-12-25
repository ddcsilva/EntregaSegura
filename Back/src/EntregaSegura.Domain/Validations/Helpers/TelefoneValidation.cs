using System.Text.RegularExpressions;
using EntregaSegura.Domain.Common;

namespace EntregaSegura.Domain.Validations.Helpers;

public static partial class TelefoneValidation
{
    public static bool ValidarTelefone(string telefone)
    {
        telefone = telefone.RemoverMascara();

        return telefone is not null && Formato().IsMatch(telefone);
    }

    // DDD obrigatório, seguido de telefone fixo (8 dígitos) ou celular (9 dígitos)
    [GeneratedRegex(@"\A[1-9]{2}9?[2-9][0-9]{7}\z")]
    private static partial Regex Formato();
}
