using System.Security.Cryptography;
using EntregaSegura.Application.Interfaces;

namespace EntregaSegura.Application.Helpers;

public class GeradorDeSenha : IGeradorDeSenha
{
    private const int Tamanho = 12;

    // Sem caracteres fáceis de confundir ao digitar (0/O, 1/l/I)
    private const string Minusculas = "abcdefghijkmnpqrstuvwxyz";
    private const string Maiusculas = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    private const string Numeros = "23456789";
    private const string Especiais = "@#$%&*!?";
    private const string Todos = Minusculas + Maiusculas + Numeros + Especiais;

    /// <summary>Gera uma senha aleatória que atende a todas as regras de <c>SenhaValidator</c>.</summary>
    public string Gerar()
    {
        Span<char> senha = stackalloc char[Tamanho];

        RandomNumberGenerator.GetItems(Todos, senha);
        RandomNumberGenerator.GetItems(Minusculas, senha[..1]);
        RandomNumberGenerator.GetItems(Maiusculas, senha[1..2]);
        RandomNumberGenerator.GetItems(Numeros, senha[2..3]);
        RandomNumberGenerator.GetItems(Especiais, senha[3..4]);
        RandomNumberGenerator.Shuffle(senha);

        return new string(senha);
    }
}
