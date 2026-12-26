import { BreakpointObserver } from '@angular/cdk/layout';
import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, ElementRef, afterEveryRender } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { avisarFalhas } from '@app/core/api/recursos';
import { obterUrlDoArquivo } from '@app/core/api/url-api';
import { Carregamento } from '@app/core/carregamento/carregamento';
import { NOME_DO_PERFIL } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { UsuarioApi } from '@app/core/sessao/usuario-api';
import { Tema } from '@app/core/tema/tema';
import { AvatarUsuario } from '@app/shared/avatar/avatar-usuario';
import { itensDoMenuPara } from './itens-do-menu';
import { PaletaDeComandos } from './paleta-de-comandos';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.html',
  host: { '(window:keydown)': 'atalhoGlobal($event)' },
  imports: [
    AvatarUsuario,
    MatButton,
    MatDivider,
    MatIcon,
    MatIconButton,
    MatMenuModule,
    MatProgressBar,
    MatSidenavModule,
    NgTemplateOutlet,
    RouterLink,
    RouterLinkActive,
    RouterOutlet
  ]
})
export class Layout {
  private readonly dialog = inject(MatDialog);
  private readonly usuarioApi = inject(UsuarioApi);
  private readonly sessao = inject(Sessao);
  protected readonly tema = inject(Tema);

  protected readonly carregando = inject(Carregamento).ativo;
  protected readonly usuario = this.sessao.usuario;
  protected readonly nomeDoPerfil = NOME_DO_PERFIL;

  protected readonly telaPequena = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 960px)')
      .pipe(map(({ matches }) => matches)),
    { requireSync: true }
  );

  private readonly consulta = this.usuarioApi.obterUsuarioLogado();
  private readonly dados = computed(() => (this.consulta.hasValue() ? this.consulta.value() : null));

  protected readonly condominio = computed(() => {
    const dados = this.dados();
    return dados && (dados.nomeCondominio ?? 'Todos os condomínios');
  });

  protected readonly fotoUrl = computed(() => {
    const trocada = this.usuarioApi.fotoAtual();
    const caminho = trocada !== undefined ? trocada : this.dados()?.foto;
    return caminho ? obterUrlDoArquivo(caminho) : null;
  });

  protected readonly grupos = computed(() => {
    const itens = itensDoMenuPara(this.usuario());

    return [
      { titulo: '', itens: itens.filter(item => item.grupo === 'operacao') },
      { titulo: 'Cadastros', itens: itens.filter(item => item.grupo === 'cadastros') }
    ].filter(grupo => grupo.itens.length > 0);
  });

  protected readonly textoDoTema = computed(() => (this.tema.escuro() ? 'Ativar modo claro' : 'Ativar modo escuro'));
  protected readonly iconeDoTema = computed(() => (this.tema.escuro() ? 'light_mode' : 'dark_mode'));

  private readonly router = inject(Router);
  private readonly raiz = inject<ElementRef<HTMLElement>>(ElementRef);
  private restaurar: { destino: string; id: number; topo: number } | null = null;
  private origem: { destino: string; id: number; topo: number } | null = null;
  protected ativar(conteudo: HTMLElement) {
    const nav = this.router.currentNavigation();
    const destino = nav?.finalUrl?.toString() ?? '';
    const detalhe = /^\/entregas\/(\d+)(?:\?|$)/.exec(destino);
    this.restaurar = this.origem?.destino === destino ? this.origem : null;
    this.origem = detalhe
      ? {
          id: Number(detalhe[1]),
          destino: nav?.previousNavigation?.finalUrl?.toString() ?? '',
          topo: conteudo.scrollTop
        }
      : null;
    conteudo.scrollTop = 0;
  }

  constructor() {
    afterEveryRender(() => {
      if (!this.restaurar) return;
      const { id, topo } = this.restaurar;
      const area = this.raiz.nativeElement.querySelector<HTMLElement>('main.conteudo');
      const link = area?.querySelector<HTMLElement>('a[href="/entregas/' + id + '"]');
      if (!link || !area) return;
      this.restaurar = null;
      area.scrollTop = topo;
      link.focus({ preventScroll: true });
      link.scrollIntoView({ block: 'nearest' });
    });
    avisarFalhas(this.consulta);
  }

  protected sair(): void {
    this.sessao.sair();
  }

  protected abrirPaleta(): void {
    if (this.usuario()?.deveTrocarSenha || this.dialog.openDialogs.length > 0) return;

    this.dialog.open(PaletaDeComandos, {
      ariaLabel: 'Ir para uma página ou ação',
      autoFocus: 'input',
      width: '480px',
      maxWidth: '94vw',
      position: { top: '12vh' }
    });
  }

  protected atalhoGlobal(evento: KeyboardEvent): void {
    if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'k') {
      evento.preventDefault();
      this.abrirPaleta();
    }
  }
}
