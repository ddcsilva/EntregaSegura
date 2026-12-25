using System.Text.Json.Serialization;

namespace EntregaSegura.API.Erros;

/// <summary>Formato único de erro da API, lido pelo front-end.</summary>
public class RespostaDeErro
{
    public RespostaDeErro(params string[] erros)
    {
        Errors = erros;
    }

    public bool Success => false;
    public IReadOnlyList<string> Errors { get; }

    /// <summary>Identifica erros que o front-end trata de forma específica.</summary>
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string Codigo { get; init; }

    public static Task EscreverAsync(HttpResponse response, int status, RespostaDeErro resposta)
    {
        response.StatusCode = status;
        return response.WriteAsJsonAsync(resposta, response.HttpContext.RequestAborted);
    }
}
