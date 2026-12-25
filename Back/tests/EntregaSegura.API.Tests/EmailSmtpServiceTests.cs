using System.Net;
using System.Net.Sockets;
using EntregaSegura.API.Configuracoes;
using EntregaSegura.API.Services;
using FluentAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace EntregaSegura.API.Tests;

public class EmailSmtpServiceTests
{
    [Fact]
    public async Task Servidor_De_Email_Que_Nao_Responde_Deve_Falhar_No_Limite()
    {
        // Aceita a conexão e nunca envia a saudação do SMTP
        using var servidor = new TcpListener(IPAddress.Loopback, 0);
        servidor.Start();

        var envio = CriarServico(((IPEndPoint)servidor.LocalEndpoint).Port)
            .EnviarEmailAsync("destino@exemplo.com.br", "Assunto", "Mensagem");

        (await envio.WaitAsync(TimeSpan.FromSeconds(15))).Should().BeFalse();
    }

    [Fact]
    public async Task Servidor_De_Email_Fora_Do_Ar_Deve_Falhar()
    {
        using var servidor = new TcpListener(IPAddress.Loopback, 0);
        servidor.Start();
        var porta = ((IPEndPoint)servidor.LocalEndpoint).Port;
        servidor.Stop();

        (await CriarServico(porta).EnviarEmailAsync("destino@exemplo.com.br", "Assunto", "Mensagem")).Should().BeFalse();
    }

    private static EmailSmtpService CriarServico(int porta)
    {
        var options = new EmailOptions
        {
            Servidor = "127.0.0.1",
            Porta = porta,
            Usuario = "conta",
            Senha = "senha",
            Remetente = "remetente@exemplo.com.br",
            LimiteEmSegundos = 1
        };

        return new EmailSmtpService(Options.Create(options), NullLogger<EmailSmtpService>.Instance);
    }
}
