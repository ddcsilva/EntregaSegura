namespace EntregaSegura.Domain.Validations.Helpers;

internal static class DigitoVerificador
{
    /// <summary>
    /// Módulo 11 usado por CPF e CNPJ. Cada caractere vale seu código ASCII menos 48,
    /// regra da Receita Federal que mantém o valor dos números e atende ao CNPJ com letras (A = 17).
    /// </summary>
    public static char Calcular(ReadOnlySpan<char> caracteres, ReadOnlySpan<int> pesos)
    {
        var soma = 0;

        for (var i = 0; i < caracteres.Length; i++)
            soma += (caracteres[i] - '0') * pesos[i];

        var resto = soma % 11;
        return resto < 2 ? '0' : (char)('0' + (11 - resto));
    }

    public static bool TemTodosOsCaracteresIguais(string valor)
    {
        return valor.All(caractere => caractere == valor[0]);
    }
}
