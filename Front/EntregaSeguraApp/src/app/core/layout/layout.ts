import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { Subject, debounceTime, takeUntil } from 'rxjs';
import { obterUrlDoArquivo } from '@app/core/api/url-api';
import { DadosDaSessao } from '@app/core/sessao/sessao.model';
import { Sessao } from '@app/core/sessao/sessao';
import { UsuarioApi } from '@app/core/sessao/usuario-api';
import { Carregamento } from '@app/core/carregamento/carregamento';
import { Avisos } from '@app/core/avisos/avisos';
import { ITENS_DO_MENU } from './itens-do-menu';
import { MatToolbar } from '@angular/material/toolbar';
import { MatIconButton, MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSidenavContainer, MatSidenav, MatSidenavContent } from '@angular/material/sidenav';
import { MatTooltip } from '@angular/material/tooltip';
import { MatDivider } from '@angular/material/divider';
import { RouterLinkActive, RouterLink, RouterOutlet } from '@angular/router';
import { AsyncPipe } from '@angular/common';

const FOTO_PADRAO = '/assets/imagens/usuarios/sem-foto.png';
const TAMANHO_MAXIMO_DA_FOTO = 2 * 1024 * 1024;

@Component({
  selector: 'app-main',
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatToolbar,
    MatIconButton,
    MatIcon,
    MatProgressBar,
    MatSidenavContainer,
    MatSidenav,
    MatTooltip,
    MatDivider,
    MatButton,
    RouterLinkActive,
    RouterLink,
    MatSidenavContent,
    RouterOutlet,
    AsyncPipe
  ]
})
export class Layout implements OnInit, OnDestroy {
  private readonly observador = inject(BreakpointObserver);
  private readonly carregamento = inject(Carregamento);
  private readonly mensagens = inject(Avisos);
  private readonly usuarioService = inject(UsuarioApi);
  private readonly autenticacaoService = inject(Sessao);

  public readonly tiposDeFoto = ['image/jpeg', 'image/png', 'image/webp'];
  public readonly fotoPadrao = FOTO_PADRAO;
  public sessao: DadosDaSessao | null = null;
  public itensDoMenu: typeof ITENS_DO_MENU = [];
  public telaPequena = false;
  public foto = FOTO_PADRAO;

  /** A espera evita que a barra pisque em respostas rápidas. */
  public readonly carregando$ = this.carregamento.ativo$.pipe(debounceTime(100));

  private readonly destruida = new Subject<void>();

  ngOnInit(): void {
    this.observador
      .observe('(max-width: 800px)')
      .pipe(takeUntil(this.destruida))
      .subscribe(resultado => (this.telaPequena = resultado.matches));

    this.autenticacaoService.sessao$.pipe(takeUntil(this.destruida)).subscribe(sessao => this.atualizarMenu(sessao));

    this.usuarioService.obterUsuarioLogado().subscribe({
      next: usuario => this.exibirFoto(usuario.foto),
      error: erro => this.mensagens.erro(erro)
    });
  }

  ngOnDestroy(): void {
    this.destruida.next();
  }

  public sair(): void {
    this.autenticacaoService.sair();
  }

  public enviarFoto(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const arquivo = campo.files?.[0];

    // Permite escolher o mesmo arquivo outra vez
    campo.value = '';

    if (!arquivo) return;

    if (!this.tiposDeFoto.includes(arquivo.type) || arquivo.size > TAMANHO_MAXIMO_DA_FOTO) {
      this.mensagens.erro('Escolha uma imagem JPEG, PNG ou WebP de até 2 MB.');
      return;
    }

    this.usuarioService.atualizarFoto(arquivo).subscribe({
      next: foto => {
        this.exibirFoto(foto);
        this.mensagens.sucesso('Foto atualizada com sucesso!');
      },
      error: erro => this.mensagens.erro(erro)
    });
  }

  private atualizarMenu(sessao: DadosDaSessao | null): void {
    this.sessao = sessao;

    // Com a senha provisória, a API só permite trocar a senha
    this.itensDoMenu =
      sessao && !sessao.deveTrocarSenha ? ITENS_DO_MENU.filter(item => item.perfis.includes(sessao.perfil)) : [];
  }

  private exibirFoto(foto: string | null): void {
    this.foto = foto ? obterUrlDoArquivo(foto) : FOTO_PADRAO;
  }
}
