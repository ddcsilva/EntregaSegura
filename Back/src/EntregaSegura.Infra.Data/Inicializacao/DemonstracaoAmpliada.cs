using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Validations.Helpers;
using EntregaSegura.Infra.Data.Contexts;
using Microsoft.EntityFrameworkCore;

namespace EntregaSegura.Infra.Data.Inicializacao;

internal static partial class DadosDeDemonstracao
{
    internal const string CnpjMirante = "87941562000118";

    private static readonly string[] Nomes =
    [
        "Alice", "André", "Bianca", "Bruna", "Caio", "Cecília", "Daniel", "Eduarda", "Fábio", "Gabriela",
        "Gustavo", "Helena", "Igor", "João Pedro", "Laura", "Lucas", "Luísa", "Mariana", "Matheus", "Miguel",
        "Natália", "Otávio", "Patrícia", "Rafael", "Renata", "Sofia", "Tiago", "Valentina", "Vítor", "Yasmin"
    ];

    private static readonly string[] Sobrenomes =
    [
        "Pires", "Nogueira", "Costa", "Mendes", "Freitas", "Ferreira", "de Oliveira", "Silva", "Ramos",
        "Alves", "Vasconcelos", "Pacheco", "Lopes", "Martins", "Santos", "Gonçalves", "Carvalho", "Araújo",
        "Moura", "Duarte", "Gomes", "Castro", "Cavalcanti", "Moreira", "Guedes", "Melo", "Correia", "Rocha", "Fonseca"
    ];

    private static readonly string[] Volumes =
    [
        "Caixa de livros", "Envelope de documentos", "Pacote pequeno", "Caixa de calçados", "Sacola lacrada",
        "Caixa de papelão grande", "Envelope acolchoado", "Tubo de pôsteres", "Kit de café", "Pacote de roupas",
        "Caixa de eletrônicos", "Saco de ração", "Embalagem térmica", "Caixa com duas peças de vidro"
    ];

    public static async Task AmpliarAsync(EntregaSeguraContext context, string hash, DateOnly hoje, DateTime agoraUtc)
    {
        var condominios = await context.Condominios
            .Where(c => c.Cnpj == "04958718000146" || c.Cnpj == "11222333000181")
            .OrderBy(c => c.Id).ToListAsync();
        if (condominios.Count != 2)
            throw new InvalidOperationException("Os dois condomínios da demonstração inicial são necessários.");

        var mirante = new Condominio("Residencial Mirante do Parque", CnpjMirante, "1134502200",
            "mirante@example.com", 3, 6, 5, "Rua do Parque", 47, "05433010", "Pinheiros", "São Paulo", "SP");
        var vila = new Condominio("Vila dos Ipês", "87042151000190", "1134502201",
            "ipes@example.com", 2, 5, 5, "Rua dos Ipês", 298, "04021000", "Vila Mariana", "São Paulo", "SP");
        context.Condominios.AddRange(mirante, vila);
        await context.SaveChangesAsync();
        context.Unidades.AddRange(CriarUnidades(mirante));
        context.Unidades.AddRange(CriarUnidades(vila));
        await context.SaveChangesAsync();
        condominios.AddRange([mirante, vila]);

        string[] empresas = ["ViaSul", "Rota Expressa", "Ponto Norte", "Veloz Logística", "Giro Urbano",
            "Linha Verde", "Horizonte Encomendas", "Rota Postal", "Transvale", "Ponte Aérea", "Circuito Entregas"];
        var transportadoras = empresas.Select((nome, i) =>
            new Transportadora(nome, null, $"113499{i:0000}", $"envios{i}@example.com")).ToArray();
        context.Transportadoras.AddRange(transportadoras);

        var fuso = TimeZoneInfo.FindSystemTimeZoneById("America/Sao_Paulo");
        var sequencia = 0;
        var sorteio = new Random(1234);
        foreach (var condominio in condominios)
        {
            var equipe = new List<Funcionario>();
            CargoFuncionario[] cargos = [CargoFuncionario.Porteiro, CargoFuncionario.Porteiro, CargoFuncionario.Zelador];
            if (condominio == mirante || condominio == vila)
                cargos = [.. cargos, CargoFuncionario.Sindico];

            foreach (var cargo in cargos)
            {
                var pessoa = CriarPessoa(++sequencia);
                var funcionario = CriarFuncionario(cargo, condominio, hoje, pessoa);
                equipe.Add(funcionario);
                context.Funcionarios.Add(funcionario);
                context.Usuarios.Add(CriarUsuario(pessoa, funcionario.PerfilDeAcesso, hash));
            }

            var unidades = await context.Unidades.Where(u => u.CondominioId == condominio.Id)
                .OrderBy(u => u.Bloco).ThenBy(u => u.Andar).ThenBy(u => u.Numero).ToListAsync();
            var moradores = await context.Moradores.Include(m => m.Pessoa)
                .Where(m => m.Unidade.CondominioId == condominio.Id &&
                    (m.Pessoa.Email == "morador@exemplo.com.br" || m.Pessoa.Email == "morador2@exemplo.com.br"))
                .ToListAsync();
            for (var i = 0; i < unidades.Count; i++)
            {
                // Algumas portas ficam vagas e outras recebem duas pessoas.
                if (i % 9 == 7) continue;
                var quantidade = i % 5 == 3 ? 2 : 1;
                for (var j = 0; j < quantidade; j++)
                {
                    var pessoa = CriarPessoa(++sequencia);
                    var morador = new Morador(300 + i, unidades[i].Id, pessoa);
                    context.Moradores.Add(morador);
                    context.Usuarios.Add(CriarUsuario(pessoa, PerfilUsuario.Morador, hash));
                    moradores.Add(morador);
                }
            }

            await context.SaveChangesAsync();
            foreach (var morador in moradores)
            {
                var total = sorteio.Next(2, 7);
                for (var i = 0; i < total; i++)
                {
                    var pendente = i == 0 && sorteio.Next(100) < 38;
                    var dias = pendente ? sorteio.Next(0, 6) : sorteio.Next(1, 46);
                    var volume = Volumes[sorteio.Next(Volumes.Length)];
                    var transportadora = transportadoras[sorteio.Next(transportadoras.Length)];
                    var responsavel = equipe[sorteio.Next(2)];
                    var entrega = new Entrega(volume, hoje.AddDays(-dias), transportadora.Id, morador.Id,
                        responsavel.Id, volume.Contains("vidro") ? "Frágil. Guardar na prateleira de baixo." : null);

                    var hora = new TimeOnly(sorteio.Next(7, 20), sorteio.Next(60));
                    var aviso = TimeZoneInfo.ConvertTimeToUtc(entrega.DataRecebimento.ToDateTime(hora), fuso);
                    if (aviso > agoraUtc) aviso = agoraUtc;
                    if (!pendente || sorteio.Next(2) == 0)
                        entrega.MarcarComoNotificada(aviso);
                    if (!pendente)
                    {
                        var retirada = aviso.AddMinutes(sorteio.Next(15, 1440));
                        entrega.ConfirmarRetirada(retirada > agoraUtc ? agoraUtc : retirada, morador.Pessoa.Nome, responsavel.Id);
                    }

                    entrega.FixarOrigem(unidades.Single(u => u.Id == morador.UnidadeId), condominio.Nome);
                    context.Entregas.Add(entrega);
                }
            }
        }

        await context.SaveChangesAsync();
    }

    private static Pessoa CriarPessoa(int numero)
    {
        var nome = Nomes[numero % Nomes.Length];
        var sobrenome = Sobrenomes[numero % Sobrenomes.Length];
        if (numero % 4 == 0) nome += " de Almeida";
        var cpf = Enumerable.Range(0, 100).Select(digitos => $"856{numero:000000}{digitos:00}")
            .First(CPFValidation.ValidarCPF);
        return new Pessoa($"{nome} {sobrenome}", cpf, $"1198500{numero:0000}", $"pessoa{numero}@example.com");
    }
}
