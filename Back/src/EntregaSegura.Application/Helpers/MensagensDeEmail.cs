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

    public static (string Assunto, string Mensagem) EntregaDisponivel(Entrega entrega)
    {
        var observacao = string.IsNullOrWhiteSpace(entrega.Observacoes)
            ? string.Empty
            : $"\nObservações: {entrega.Observacoes}";

        return (
            "Entrega pendente de retirada",
            $"""
            Olá {entrega.Morador.Pessoa.Nome},

            Você possui uma entrega pendente de retirada na portaria!

            Descrição: {entrega.Descricao}
            Transportadora: {entrega.Transportadora.Nome}
            Unidade: {entrega.Morador.Unidade.Descricao}
            Recebida em: {entrega.DataRecebimento:dd/MM/yyyy}{observacao}
            Código de retirada (PIN): {entrega.CodigoRetirada}

            Informe o código acima na portaria ao retirar sua encomenda (conferência opcional).

            Atenciosamente,
            Equipe EntregaSegura
            """);
    }

    public static (string Assunto, string Mensagem) RecuperacaoDeSenha(Pessoa pessoa, string senhaProvisoria) => (
        "Recuperação de acesso ao EntregaSegura",
        $"""
        Olá {pessoa.Nome},

        Recebemos uma solicitação para redefinir a sua senha no EntregaSegura.

        Usuário: {pessoa.Email}
        Nova senha provisória: {senhaProvisoria}

        A senha deverá ser trocada assim que você entrar no sistema.
        Se você não fez esta solicitação, procure a administração do condomínio.

        Atenciosamente,
        Equipe EntregaSegura
        """);
}
