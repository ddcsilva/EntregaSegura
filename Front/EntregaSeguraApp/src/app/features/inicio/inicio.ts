import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { itensDe } from '@app/core/api/recursos';
import { Avisos } from '@app/core/avisos/avisos';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { UsuarioApi } from '@app/core/sessao/usuario-api';
import { CondominiosApi } from '@app/features/condominios';
import {
  BADGE_STATUS_ENTREGA,
  ConfirmarRetiradaDados,
  DialogoRetirada,
  diasAguardando,
  Entrega,
  EntregasApi,
  StatusDaEntrega,
  textoTempoEspera
} from '@app/features/entregas';
import { BadgeStatus } from '@app/shared/badge-status/badge-status';
import { Dialogos } from '@app/shared/confirmacao/dialogos';
import { hoje, paraDataIso } from '@app/shared/datas/datas';
import { EsqueletoLista } from '@app/shared/esqueleto/esqueleto-lista';
import { EstadoVazio } from '@app/shared/estado-vazio/estado-vazio';
import { formatarData } from '@app/shared/formatar';
import { Titulo } from '@app/shared/titulo/titulo';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss',
  imports: [
    BadgeStatus,
    DatePipe,
    EsqueletoLista,
    EstadoVazio,
    MatButton,
    MatIcon,
    MatIconButton,
    MatTooltip,
    RouterLink,
    Titulo
  ]
})
export class Inicio {
  private readonly api = inject(EntregasApi);
  private readonly avisos = inject(Avisos);
  private readonly dialog = inject(MatDialog);
  private readonly dialogos = inject(Dialogos);
  private readonly sessao = inject(Sessao);

  protected readonly Status = StatusDaEntrega;
  protected readonly ehMorador = this.sessao.possuiPerfil(Perfil.Morador);
  protected readonly ehAdmin = this.sessao.possuiPerfil(Perfil.Administrador);
  protected readonly ehSindico = this.sessao.possuiPerfil(Perfil.Sindico);
  protected readonly podeCriar = this.sessao.possuiPerfil(Perfil.Sindico, Perfil.Funcionario);

  protected readonly usuario = this.sessao.usuario;
  private readonly consultaUsuario = inject(UsuarioApi).obterUsuarioLogado();
  private readonly consultaEntregas = this.api.obterTodos();
  private readonly consultaCondominios = this.ehAdmin ? inject(CondominiosApi).obterTodos() : null;

  protected readonly carregando = computed(() => !this.consultaEntregas.hasValue() && !this.consultaEntregas.error());
  protected readonly erro = computed(() => Boolean(this.consultaEntregas.error()));

  protected readonly saudacao = computed(() => {
    const nome = this.usuario()?.nome.split(' ')[0] ?? '';
    return nome ? `Olá, ${nome}` : 'Início';
  });

  protected readonly subtitulo = computed(() => {
    const ctx = this.consultaUsuario.hasValue() ? this.consultaUsuario.value() : null;
    if (!ctx) return 'Acompanhe o resumo das entregas do condomínio.';
    if (ctx.descricaoUnidade && ctx.nomeCondominio) return `${ctx.descricaoUnidade} · ${ctx.nomeCondominio}`;
    return ctx.nomeCondominio ?? 'Visão consolidada de todos os condomínios';
  });

  private readonly todas = computed(() => itensDe(this.consultaEntregas));
  private readonly hojeIso = paraDataIso(hoje());

  protected readonly pendentes = computed(() => this.todas().filter(e => e.status !== StatusDaEntrega.Retirada));
  protected readonly recebidas = computed(() => this.todas().filter(e => e.status === StatusDaEntrega.Recebida));
  protected readonly notificadas = computed(() => this.todas().filter(e => e.status === StatusDaEntrega.Notificada));
  protected readonly retiradasRecentes = computed(() =>
    this.todas()
      .filter(e => e.status === StatusDaEntrega.Retirada)
      .slice(0, 5)
  );

  protected readonly retiradasHoje = computed(
    () =>
      this.todas().filter(e => e.status === StatusDaEntrega.Retirada && e.dataRetirada?.startsWith(this.hojeIso)).length
  );

  protected readonly atrasadas = computed(() => this.pendentes().filter(e => diasAguardando(e.dataRecebimento) >= 3));

  protected readonly filaUrgente = computed(() =>
    [...this.pendentes()].sort((a, b) => a.dataRecebimento.localeCompare(b.dataRecebimento)).slice(0, 6)
  );

  protected readonly resumoCondominios = computed(() => {
    if (!this.consultaCondominios) return [];
    const condominios = itensDe(this.consultaCondominios);
    const entregas = this.todas();

    return condominios.map(condominio => {
      const doCond = entregas.filter(e => e.condominioId === condominio.id);
      return {
        id: condominio.id,
        nome: condominio.nome,
        cidade: `${condominio.cidade}/${condominio.estado}`,
        pendentes: doCond.filter(e => e.status !== StatusDaEntrega.Retirada).length,
        atrasadas: doCond.filter(e => e.status !== StatusDaEntrega.Retirada && diasAguardando(e.dataRecebimento) >= 3)
          .length,
        total: doCond.length
      };
    });
  });

  protected readonly formatar = formatarData;
  protected readonly textoEspera = textoTempoEspera;
  protected readonly badgeDe = (status: StatusDaEntrega) => BADGE_STATUS_ENTREGA[status];
  protected readonly ehAtrasada = (e: Entrega) => diasAguardando(e.dataRecebimento) >= 3;

  protected recarregar(): void {
    this.consultaEntregas.reload();
  }

  protected notificar(entrega: Entrega): void {
    this.dialogos
      .confirmar({
        titulo: 'Confirmação de Envio de Notificação',
        mensagem: `Deseja enviar uma notificação de entrega para ${entrega.nomeMorador}?`,
        informacaoAdicional: `O e-mail será enviado para ${entrega.emailMorador} com o código de retirada.`
      })
      .pipe(switchMap(() => this.api.notificar(entrega.id)))
      .subscribe({
        next: () => {
          this.consultaEntregas.reload();
          this.avisos.sucesso('Notificação enviada para o morador com sucesso!');
        },
        error: erro => this.avisos.erro(erro)
      });
  }

  protected confirmarRetirada(entrega: Entrega): void {
    this.dialog
      .open<DialogoRetirada, Entrega, ConfirmarRetiradaDados>(DialogoRetirada, {
        data: entrega,
        width: '440px',
        maxWidth: '94vw'
      })
      .afterClosed()
      .pipe(
        filter((dados): dados is ConfirmarRetiradaDados => Boolean(dados)),
        switchMap(dados => this.api.confirmarRetirada(entrega.id, dados))
      )
      .subscribe({
        next: () => {
          this.consultaEntregas.reload();
          this.avisos.sucesso('Retirada da entrega confirmada com sucesso!');
        },
        error: erro => this.avisos.erro(erro)
      });
  }

  protected async copiarPin(codigo: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(codigo);
      this.avisos.sucesso('Código de retirada copiado.');
    } catch {
      this.avisos.aviso('Não foi possível copiar automaticamente.');
    }
  }
}
