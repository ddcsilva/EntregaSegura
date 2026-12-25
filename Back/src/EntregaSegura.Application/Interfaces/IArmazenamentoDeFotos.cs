namespace EntregaSegura.Application.Interfaces;

public interface IArmazenamentoDeFotos
{
    /// <returns>O caminho relativo da foto, no formato usado na URL.</returns>
    Task<string> SalvarAsync(Stream conteudo, string extensao);

    /// <summary>Remove a foto se ela existir. Aceita caminho nulo.</summary>
    void Remover(string caminho);
}
