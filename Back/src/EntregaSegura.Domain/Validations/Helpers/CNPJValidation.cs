using System.Text.RegularExpressions;
using EntregaSegura.Domain.Common;

namespace EntregaSegura.Domain.Validations.Helpers;

public static partial class CNPJValidation
{
    private static readonly int[] PesosPrimeiroDigito = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    private static readonly int[] PesosSegundoDigito = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

    /// <summary>Aceita o CNPJ numérico e o alfanumérico, emitido pela Receita Federal desde julho de 2026.</summary>
    public static bool ValidarCNPJ(string cnpj)
    {
        cnpj = cnpj.RemoverMascara()?.ToUpperInvariant();

        if (cnpj is null || !Formato().IsMatch(cnpj) || DigitoVerificador.TemTodosOsCaracteresIguais(cnpj))
            return false;

        return cnpj[12] == DigitoVerificador.Calcular(cnpj.AsSpan(0, 12), PesosPrimeiroDigito)
            && cnpj[13] == DigitoVerificador.Calcular(cnpj.AsSpan(0, 13), PesosSegundoDigito);
    }

    [GeneratedRegex(@"\A[0-9A-Z]{12}[0-9]{2}\z")]
    private static partial Regex Formato();
}
