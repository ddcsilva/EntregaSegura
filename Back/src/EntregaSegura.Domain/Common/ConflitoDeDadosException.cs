namespace EntregaSegura.Domain.Common;

/// <summary>
/// O banco recusou a gravação porque os dados mudaram entre a validação e o salvamento
/// (registro duplicado, removido ou alterado por outra requisição).
/// </summary>
public class ConflitoDeDadosException : Exception
{
    public ConflitoDeDadosException(Exception causa)
        : base("Os dados foram alterados por outra operação. Atualize a página e tente novamente.", causa) { }
}
