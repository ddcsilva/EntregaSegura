using EntregaSegura.Domain.Common;
using Microsoft.AspNetCore.Diagnostics;

namespace EntregaSegura.API.Erros;

/// <summary>Registra a exceção e responde sem expor detalhes internos.</summary>
public class TratadorDeExcecoes : IExceptionHandler
{
    private readonly ILogger<TratadorDeExcecoes> _logger;

    public TratadorDeExcecoes(ILogger<TratadorDeExcecoes> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        // O cliente desistiu da requisição: não há a quem responder
        if (exception is OperationCanceledException && httpContext.RequestAborted.IsCancellationRequested) return true;

        var (status, mensagem) = exception switch
        {
            ConflitoDeDadosException => (StatusCodes.Status409Conflict, exception.Message),
            BadHttpRequestException erro => (erro.StatusCode, "A requisição é inválida."),
            _ => (StatusCodes.Status500InternalServerError, "Ocorreu um erro inesperado. Tente novamente mais tarde.")
        };

        if (status >= StatusCodes.Status500InternalServerError)
            _logger.LogError(exception, "Erro não tratado em {Metodo} {Caminho}", httpContext.Request.Method, httpContext.Request.Path);
        else
            _logger.LogWarning(exception, "Requisição recusada em {Metodo} {Caminho}", httpContext.Request.Method, httpContext.Request.Path);

        await RespostaDeErro.EscreverAsync(httpContext.Response, status, new RespostaDeErro(mensagem));

        return true;
    }
}
