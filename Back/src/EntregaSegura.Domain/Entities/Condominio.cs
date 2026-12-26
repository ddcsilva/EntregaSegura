using EntregaSegura.Domain.Common;

namespace EntregaSegura.Domain.Entities;

public sealed class Condominio : Empresa
{
    public const int MaximoDeBlocos = 20;
    public const int MaximoDeAndares = 40;
    public const int MaximoDeUnidadesPorAndar = 10;

    private readonly List<Unidade> _unidades = [];
    private readonly List<Funcionario> _funcionarios = [];

    private Condominio() { }

    public Condominio(
        string nome,
        string cnpj,
        string telefone,
        string email,
        int quantidadeBlocos,
        int quantidadeUnidades,
        int quantidadeAndares,
        string logradouro,
        int numero,
        string cep,
        string bairro,
        string cidade,
        string estado)
    {
        Atualizar(nome, cnpj, telefone, email, quantidadeBlocos, quantidadeUnidades, quantidadeAndares,
            logradouro, numero, cep, bairro, cidade, estado);
    }

    public int DiasParaAtraso { get; private set; } = 3;
    public DateOnly LimiteParaAtraso(DateOnly hoje) => hoje.AddDays(-DiasParaAtraso);

    public int HorasParaLembrete { get; private set; } = 72;

    public void ConfigurarPrazos(int diasParaAtraso, int horasParaLembrete)
    {
        DiasParaAtraso = diasParaAtraso;
        HorasParaLembrete = horasParaLembrete;
    }

    public int QuantidadeBlocos { get; private set; }

    /// <summary>Quantidade de unidades em cada andar de um bloco.</summary>
    public int QuantidadeUnidades { get; private set; }

    /// <summary>Quantidade de andares em cada bloco.</summary>
    public int QuantidadeAndares { get; private set; }

    public string Logradouro { get; private set; }
    public int Numero { get; private set; }
    public string Cep { get; private set; }
    public string Bairro { get; private set; }
    public string Cidade { get; private set; }
    public string Estado { get; private set; }

    // Propriedades de Navegação
    public IReadOnlyCollection<Unidade> Unidades => _unidades;
    public IReadOnlyCollection<Funcionario> Funcionarios => _funcionarios;

    public void Atualizar(
        string nome,
        string cnpj,
        string telefone,
        string email,
        int quantidadeBlocos,
        int quantidadeUnidades,
        int quantidadeAndares,
        string logradouro,
        int numero,
        string cep,
        string bairro,
        string cidade,
        string estado)
    {
        DefinirDadosDaEmpresa(nome, cnpj, telefone, email);

        QuantidadeBlocos = quantidadeBlocos;
        QuantidadeUnidades = quantidadeUnidades;
        QuantidadeAndares = quantidadeAndares;
        Logradouro = logradouro.Aparar();
        Numero = numero;
        Cep = cep.RemoverMascara();
        Bairro = bairro.Aparar();
        Cidade = cidade.Aparar();
        Estado = estado.Aparar()?.ToUpperInvariant();
    }

    /// <summary>Indica se a posição informada existe dentro das dimensões do condomínio.</summary>
    public bool Comporta(int bloco, int andar, int numero)
    {
        return bloco >= 1 && bloco <= QuantidadeBlocos
            && andar >= 1 && andar <= QuantidadeAndares
            && numero >= 1 && numero <= QuantidadeUnidades;
    }
}
