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

    public static (string Assunto, string Mensagem) EntregaDisponivel(Entrega entrega, bool lembrete = false)
    {
        var observacao = string.IsNullOrWhiteSpace(entrega.Observacoes)
            ? string.Empty
            : $"\nObservações: {entrega.Observacoes}";

        return (
            lembrete ? "Lembrete de retirada na portaria" : "Entrega pendente de retirada",
            $"""
            Olá {entrega.Morador.Pessoa.Nome},

            {(lembrete ? "Sua encomenda ainda está na portaria. Lembre-se de retirá-la." : "Você possui uma entrega pendente de retirada na portaria!")}

            Descrição: {entrega.Descricao}
            Transportadora: {entrega.Transportadora.Nome}
            Portaria: {entrega.Portaria.Nome}
            {entrega.EnderecoOrigem ?? "Endereço no recebimento não registrado"}
            Recebida em: {entrega.DataRecebimento:dd/MM/yyyy}{observacao}
            Código de retirada (PIN): {entrega.CodigoRetirada}

            Apresente o código na portaria. Sem o código, apresente documento com foto.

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
