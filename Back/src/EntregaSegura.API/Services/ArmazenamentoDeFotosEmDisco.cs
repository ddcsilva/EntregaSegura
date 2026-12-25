using EntregaSegura.Application.Interfaces;

namespace EntregaSegura.API.Services;

public class ArmazenamentoDeFotosEmDisco : IArmazenamentoDeFotos
{
    public const string PastaPublica = "Resources";
    private const string PastaDasFotos = "Imagens";

    private readonly string _pastaRaiz;
    private readonly ILogger<ArmazenamentoDeFotosEmDisco> _logger;

    public ArmazenamentoDeFotosEmDisco(IHostEnvironment ambiente, ILogger<ArmazenamentoDeFotosEmDisco> logger)
    {
        _pastaRaiz = Path.Combine(ambiente.ContentRootPath, PastaPublica, PastaDasFotos);
        _logger = logger;
    }

    public async Task<string> SalvarAsync(Stream conteudo, string extensao)
    {
        Directory.CreateDirectory(_pastaRaiz);

        var nomeDoArquivo = $"{Guid.NewGuid():N}{extensao}";

        await using var arquivo = File.Create(Path.Combine(_pastaRaiz, nomeDoArquivo));
        await conteudo.CopyToAsync(arquivo);

        return $"{PastaPublica}/{PastaDasFotos}/{nomeDoArquivo}";
    }

    public void Remover(string caminho)
    {
        if (string.IsNullOrEmpty(caminho)) return;

        try
        {
            File.Delete(Path.Combine(_pastaRaiz, Path.GetFileName(caminho)));
        }
        catch (Exception excecao) when (excecao is IOException or UnauthorizedAccessException)
        {
            // Sobra um arquivo sem uso no disco, o que não justifica recusar uma operação já salva
            _logger.LogWarning(excecao, "Não foi possível apagar a foto {Caminho}", caminho);
        }
    }
}
