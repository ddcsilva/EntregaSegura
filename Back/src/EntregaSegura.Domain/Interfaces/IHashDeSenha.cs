namespace EntregaSegura.Domain.Interfaces;

public interface IHashDeSenha
{
    string Gerar(string senha);

    /// <param name="precisaAtualizar">Verdadeiro quando o hash usa parâmetros antigos e deve ser gerado de novo.</param>
    bool Verificar(string hash, string senha, out bool precisaAtualizar);
}
