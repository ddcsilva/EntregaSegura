using System.Text;

namespace EntregaSegura.API.Configuracoes;

public class JwtOptions
{
    public const string Secao = "Jwt";

    /// <summary>O HS256 exige uma chave de pelo menos 256 bits.</summary>
    public const int TamanhoMinimoDaChaveEmBytes = 32;

    public string Chave { get; set; }
    public string Emissor { get; set; }
    public string Audiencia { get; set; }
    public int ExpiracaoEmHoras { get; set; } = 8;

    public byte[] ObterBytesDaChave() => Encoding.UTF8.GetBytes(Chave);

    public bool TemChaveValida() => Chave is not null && ObterBytesDaChave().Length >= TamanhoMinimoDaChaveEmBytes;
}
