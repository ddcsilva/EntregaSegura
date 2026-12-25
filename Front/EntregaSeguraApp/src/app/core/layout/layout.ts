import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { avisarFalhas } from '@app/core/api/recursos';
import { obterUrlDoArquivo } from '@app/core/api/url-api';
import { Avisos } from '@app/core/avisos/avisos';
import { Carregamento } from '@app/core/carregamento/carregamento';
import { NOME_DO_PERFIL } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { UsuarioApi } from '@app/core/sessao/usuario-api';
import { Tema } from '@app/core/tema/tema';
import { AvatarUsuario } from '@app/shared/avatar/avatar-usuario';
import { ITENS_DO_MENU } from './itens-do-menu';
import { PaletaDeComandos } from './paleta-de-comandos';

const TIPOS_DE_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANHO_MAXIMO_DA_FOTO = 2 * 1024 * 1024;

@Component({
  selector: 'app-layout',
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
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
    MatTooltip,
    RouterLink,
    RouterLinkActive,
    RouterOutlet
  ]
})
export class Layout {
  private readonly avisos = inject(Avisos);
  private readonly dialog = inject(MatDialog);
  private readonly usuarioApi = inject(UsuarioApi);
  private readonly sessao = inject(Sessao);
  protected readonly tema = inject(Tema);

  protected readonly tiposDeFoto = TIPOS_DE_FOTO.join(',');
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

  protected readonly contextoUsuario = computed(() => (this.consulta.hasValue() ? this.consulta.value() : null));

  protected readonly subtituloContexto = computed(() => {
    const dados = this.contextoUsuario();
    if (!dados) return '';
    return dados.nomeCondominio ?? 'Todos os condomínios';
  });

  protected readonly fotoUrl = computed(() => {
    const sobrescrita = this.usuarioApi.fotoAtual();
    const caminho = sobrescrita !== undefined ? sobrescrita : (this.contextoUsuario()?.foto ?? null);
    return caminho ? obterUrlDoArquivo(caminho) : null;
  });

  protected readonly itensOperacao = computed(() => this.filtrarGrupo('operacao'));
  protected readonly itensCadastros = computed(() => this.filtrarGrupo('cadastros'));

  constructor() {
    avisarFalhas(this.consulta);
  }

  protected sair(): void {
    this.usuarioApi.limparEstadoLocal();
    this.sessao.sair();
  }

  protected abrirPaleta(): void {
    if (this.usuario()?.deveTrocarSenha) return;
    this.dialog.open(PaletaDeComandos, {
      autoFocus: 'input',
      panelClass: 'paleta-dialog',
      maxWidth: '94vw'
    });
  }

  protected atalhoGlobal(evento: KeyboardEvent): void {
    if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'k') {
      evento.preventDefault();
      this.abrirPaleta();
    }
  }

  protected enviarFoto(campo: HTMLInputElement): void {
    const arquivo = campo.files?.[0];

    // Permite escolher o mesmo arquivo outra vez
    campo.value = '';

    if (!arquivo) return;

    if (!TIPOS_DE_FOTO.includes(arquivo.type) || arquivo.size > TAMANHO_MAXIMO_DA_FOTO) {
      this.avisos.erro('Escolha uma imagem JPEG, PNG ou WebP de até 2 MB.');
      return;
    }

    this.usuarioApi.atualizarFoto(arquivo).subscribe({
      next: () => this.avisos.sucesso('Foto atualizada com sucesso!'),
      error: erro => this.avisos.erro(erro)
    });
  }

  private filtrarGrupo(grupo: 'operacao' | 'cadastros') {
    const usuario = this.usuario();
    if (!usuario || usuario.deveTrocarSenha) return [];
    return ITENS_DO_MENU.filter(item => item.grupo === grupo && item.perfis.includes(usuario.perfil));
  }
}
