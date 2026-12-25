namespace EntregaSegura.Application.Interfaces;

public interface IGeradorDeSenha
{
    /// <summary>Gera a senha provisória, que deve ser trocada no primeiro acesso.</summary>
    string Gerar();
}
