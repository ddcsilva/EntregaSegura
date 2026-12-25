namespace EntregaSegura.Domain.Common;

public static class TextoExtensions
{
    private const string CaracteresDeMascara = ".-/() ";

    /// <summary>Remove espaços das pontas; texto vazio vira nulo.</summary>
    public static string Aparar(this string valor)
    {
        return string.IsNullOrWhiteSpace(valor) ? null : valor.Trim();
    }

    /// <summary>
    /// Remove só os caracteres usados em máscaras de documento, telefone e CEP.
    /// Qualquer outro caractere inválido permanece, para que a validação o rejeite.
    /// </summary>
    public static string RemoverMascara(this string valor)
    {
        return string.IsNullOrWhiteSpace(valor)
            ? null
            : string.Concat(valor.Where(caractere => !CaracteresDeMascara.Contains(caractere)));
    }

    public static string NormalizarEmail(this string valor)
    {
        return valor.Aparar()?.ToLowerInvariant();
    }
}
