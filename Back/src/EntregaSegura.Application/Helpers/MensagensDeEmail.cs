using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Application.Helpers;

public static class MensagensDeEmail
{
    public static (string Assunto, string Mensagem) DadosDeAcesso(Pessoa pessoa, string senhaProvisoria) => (
        "Seu acesso ao EntregaSegura",
        $"""
        Olá {pessoa.Nome},

        Estes são os seus dados de acesso ao EntregaSegura:

        Usuário: {pessoa.Email}
        Senha provisória: {senhaProvisoria}

        A senha deverá ser trocada no primeiro acesso.

        Atenciosamente,
        Equipe EntregaSegura
        """);

    public static (string Assunto, string Mensagem) EntregaDisponivel(Entrega entrega) => (
        "Entrega pendente de retirada",
        $"""
        Olá {entrega.Morador.Pessoa.Nome},

        Você possui uma entrega pendente de retirada!

        A entrega foi realizada pela transportadora {entrega.Transportadora.Nome} no dia {entrega.DataRecebimento:dd/MM/yyyy}.

        Pedimos, por gentileza, que retire sua entrega o quanto antes.

        Atenciosamente,
        Equipe EntregaSegura
        """);
}
