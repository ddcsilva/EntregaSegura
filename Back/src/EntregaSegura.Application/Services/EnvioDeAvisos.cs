using EntregaSegura.Application.Helpers;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Interfaces;

namespace EntregaSegura.Application.Services;

public sealed class EnvioDeAvisos(IEntregaRepository entregas, IEmailService email, TimeProvider relogio)
{
    public async Task ProcessarLembreteAsync(int id)
    {
        // Um reenvio, uma retirada ou uma mudança de prazo pode ter ocorrido desde a seleção do lote.
        var entrega = await entregas.ObterComDetalhesAsync(id, rastrearAlteracoes: true);
        var agora = relogio.GetUtcNow().UtcDateTime;
        if (entrega?.Portaria is null || entrega.EnvioEmCurso(agora)) return;

        var prazo = entrega.Portaria.HorasParaLembrete;
        if (entrega.PrevisaoLembrete(prazo) <= agora)
            await EnviarAsync(entrega, automatico: true);
    }

    public Task<bool> NotificarAsync(Entrega entrega) => EnviarAsync(entrega, automatico: false);

    private async Task<bool> EnviarAsync(Entrega entrega, bool automatico)
    {
        var (assunto, mensagem) = MensagensDeEmail.EntregaDisponivel(entrega, automatico);
        var aviso = entrega.IniciarAviso(relogio.GetUtcNow().UtcDateTime, automatico);

        // A reserva é durável. Se o processo cair após o SMTP aceitar a mensagem, o agendador
        // não repetirá um envio cujo resultado ficou desconhecido.
        await entregas.SalvarAlteracoesAsync();
        var enviado = await email.EnviarEmailAsync(entrega.Morador.Pessoa.Email, assunto, mensagem);
        entrega.ConcluirAviso(aviso, enviado, relogio.GetUtcNow().UtcDateTime);
        await entregas.SalvarAlteracoesAsync();
        return enviado;
    }
}
