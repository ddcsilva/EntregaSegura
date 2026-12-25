using System.Text.RegularExpressions;
using EntregaSegura.Domain.Common;

namespace EntregaSegura.Domain.Validations.Helpers;

public static partial class CPFValidation
{
    private static readonly int[] PesosPrimeiroDigito = [10, 9, 8, 7, 6, 5, 4, 3, 2];
    private static readonly int[] PesosSegundoDigito = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2];

    public static bool ValidarCPF(string cpf)
    {
        cpf = cpf.RemoverMascara();

        // Sequências como 111.111.111-11 passam no cálculo dos dígitos, mas não são CPFs válidos
        if (cpf is null || !Formato().IsMatch(cpf) || DigitoVerificador.TemTodosOsCaracteresIguais(cpf))
            return false;

        return cpf[9] == DigitoVerificador.Calcular(cpf.AsSpan(0, 9), PesosPrimeiroDigito)
            && cpf[10] == DigitoVerificador.Calcular(cpf.AsSpan(0, 10), PesosSegundoDigito);
    }

    [GeneratedRegex(@"\A[0-9]{11}\z")]
    private static partial Regex Formato();
}
