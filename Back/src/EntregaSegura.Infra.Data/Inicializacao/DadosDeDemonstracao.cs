using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Infra.Data.Contexts;

namespace EntregaSegura.Infra.Data.Inicializacao;

/// <summary>Pessoas, empresas e documentos fictícios. Dois condomínios permitem conferir o isolamento entre eles.</summary>
internal static partial class DadosDeDemonstracao
{
    public static async Task InserirAsync(EntregaSeguraContext context, string hashSenha, DateOnly hoje)
    {
        var boaVista = new Condominio("Condomínio Boa Vista", "04958718000146", "1140028922", "contato@boavista.exemplo.com.br",
            quantidadeBlocos: 2, quantidadeUnidades: 7, quantidadeAndares: 4,
            "Rua das Acácias", 55, "04567010", "Jardim Paulistano", "São Paulo", "SP");

        var jardimDasFlores = new Condominio("Condomínio Jardim das Flores", "11222333000181", "1132654321", "contato@jardim.exemplo.com.br",
            quantidadeBlocos: 1, quantidadeUnidades: 4, quantidadeAndares: 3,
            "Rua das Hortênsias", 120, "01311000", "Bela Vista", "São Paulo", "SP");

        context.Condominios.AddRange(boaVista, jardimDasFlores);
        await context.SaveChangesAsync();

        var unidadesBoaVista = CriarUnidades(boaVista);
        var unidadesJardim = CriarUnidades(jardimDasFlores);
        context.Unidades.AddRange(unidadesBoaVista);
        context.Unidades.AddRange(unidadesJardim);

        var sindico = CriarFuncionario(CargoFuncionario.Sindico, boaVista, hoje,
            new Pessoa("José Almeida", "38813954077", "1132567892", "sindico@exemplo.com.br"));
        var porteiro = CriarFuncionario(CargoFuncionario.Porteiro, boaVista, hoje,
            new Pessoa("Carlos Pereira", "16522195011", "11932567891", "porteiro@exemplo.com.br"));
        var outroSindico = CriarFuncionario(CargoFuncionario.Sindico, jardimDasFlores, hoje,
            new Pessoa("Marta Ribeiro", "52998224725", "1132567893", "sindico2@exemplo.com.br"));

        var transportadora = new Transportadora("Transportadora Exemplo", "60674818000111", "1132567894", "contato@transportadora.exemplo.com.br");

        context.Funcionarios.AddRange(sindico, porteiro, outroSindico);
        context.Transportadoras.Add(transportadora);
        await context.SaveChangesAsync();

        var morador = new Morador(123, unidadesBoaVista[0].Id,
            new Pessoa("Ana Souza", "05245246023", "11932567890", "morador@exemplo.com.br"));
        var outroMorador = new Morador(210, unidadesJardim[0].Id,
            new Pessoa("Paulo Lima", "11144477735", "11932567895", "morador2@exemplo.com.br"));

        context.Moradores.AddRange(morador, outroMorador);
        context.Usuarios.AddRange(
            ComSenhaDefinitiva(InicializadorDeBanco.CriarAdministrador("admin", "admin@exemplo.com.br", hashSenha), hashSenha),
            CriarUsuario(sindico.Pessoa, sindico.PerfilDeAcesso, hashSenha),
            CriarUsuario(porteiro.Pessoa, porteiro.PerfilDeAcesso, hashSenha),
            CriarUsuario(outroSindico.Pessoa, outroSindico.PerfilDeAcesso, hashSenha),
            CriarUsuario(morador.Pessoa, PerfilUsuario.Morador, hashSenha),
            CriarUsuario(outroMorador.Pessoa, PerfilUsuario.Morador, hashSenha));
        await context.SaveChangesAsync();

        var recebida = new Entrega("Caixa média", hoje, transportadora.Id, morador.Id, porteiro.Id,
            "Entregar diretamente ao morador");

        var notificada = new Entrega("Envelope", hoje.AddDays(-4), transportadora.Id, morador.Id, sindico.Id);
        notificada.MarcarComoNotificada(DateTime.UtcNow.AddDays(-4));

        var retirada = new Entrega("Caixa pequena", hoje, transportadora.Id, morador.Id, sindico.Id);
        retirada.ConfirmarRetirada(DateTime.UtcNow, morador.Pessoa.Nome, sindico.Id);

        var deOutroCondominio = new Entrega("Pacote", hoje, transportadora.Id, outroMorador.Id, outroSindico.Id);

        foreach (var entrega in new[] { recebida, notificada, retirada })
            entrega.FixarOrigem(unidadesBoaVista[0], boaVista.Nome);
        deOutroCondominio.FixarOrigem(unidadesJardim[0], jardimDasFlores.Nome);
        context.Entregas.AddRange(recebida, notificada, retirada, deOutroCondominio);
        await context.SaveChangesAsync();
    }

    private static List<Unidade> CriarUnidades(Condominio condominio)
    {
        return (from bloco in Enumerable.Range(1, condominio.QuantidadeBlocos)
                from andar in Enumerable.Range(1, condominio.QuantidadeAndares)
                from numero in Enumerable.Range(1, condominio.QuantidadeUnidades)
                select new Unidade(numero, andar, bloco, condominio.Id)).ToList();
    }

    private static Funcionario CriarFuncionario(CargoFuncionario cargo, Condominio condominio, DateOnly hoje, Pessoa pessoa)
    {
        return new Funcionario(cargo, hoje.AddYears(-1), dataDemissao: null, condominio.Id, pessoa);
    }

    private static Usuario CriarUsuario(Pessoa pessoa, PerfilUsuario perfil, string hashSenha)
    {
        return ComSenhaDefinitiva(new Usuario(pessoa.Email, hashSenha, perfil, pessoa), hashSenha);
    }

    private static Usuario ComSenhaDefinitiva(Usuario usuario, string hashSenha)
    {
        usuario.AlterarSenha(hashSenha);
        return usuario;
    }
}
