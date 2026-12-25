namespace EntregaSegura.Application.Helpers;

/// <summary>Identifica a imagem pelos primeiros bytes. Nome e tipo enviados pelo cliente não são confiáveis.</summary>
public static class IdentificadorDeImagem
{
    public const int BytesNecessarios = 12;

    /// <returns>A extensão do arquivo, ou nulo se o conteúdo não for JPEG, PNG ou WebP.</returns>
    public static string ObterExtensao(ReadOnlySpan<byte> inicioDoArquivo)
    {
        if (inicioDoArquivo.StartsWith((ReadOnlySpan<byte>)[0xFF, 0xD8, 0xFF]))
            return ".jpg";

        if (inicioDoArquivo.StartsWith((ReadOnlySpan<byte>)[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))
            return ".png";

        if (inicioDoArquivo.Length >= BytesNecessarios
            && inicioDoArquivo.StartsWith("RIFF"u8)
            && inicioDoArquivo[8..].StartsWith("WEBP"u8))
            return ".webp";

        return null;
    }
}
