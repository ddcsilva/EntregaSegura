import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbar } from '@angular/material/toolbar';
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
import { ITENS_DO_MENU } from './itens-do-menu';

const FOTO_PADRAO = '/assets/imagens/usuarios/sem-foto.png';
const TIPOS_DE_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANHO_MAXIMO_DA_FOTO = 2 * 1024 * 1024;

@Component({
  selector: 'app-layout',
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
  imports: [
    MatButton,
    MatDivider,
    MatIcon,
    MatIconButton,
    MatProgressBar,
    MatSidenavModule,
    MatToolbar,
    MatTooltip,
    RouterLink,
    RouterLinkActive,
    RouterOutlet
  ]
})
export class Layout {
  private readonly avisos = inject(Avisos);
  private readonly usuarioApi = inject(UsuarioApi);
  private readonly sessao = inject(Sessao);

  protected readonly tiposDeFoto = TIPOS_DE_FOTO.join(',');
  protected readonly carregando = inject(Carregamento).ativo;
  protected readonly usuario = this.sessao.usuario;
  protected readonly nomeDoPerfil = NOME_DO_PERFIL;

  protected readonly telaPequena = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 800px)')
      .pipe(map(({ matches }) => matches)),
    { requireSync: true }
  );

  protected readonly itensDoMenu = computed(() => {
    const usuario = this.usuario();

    // Com a senha provisória, a API só permite trocar a senha
    return usuario && !usuario.deveTrocarSenha
      ? ITENS_DO_MENU.filter(({ perfis }) => perfis.includes(usuario.perfil))
      : [];
  });

  private readonly consulta = this.usuarioApi.obterUsuarioLogado();

  protected readonly foto = linkedSignal(() => {
    const foto = this.consulta.hasValue() ? this.consulta.value().foto : null;
    return foto ? obterUrlDoArquivo(foto) : FOTO_PADRAO;
  });

  constructor() {
    avisarFalhas(this.consulta);
  }

  protected sair(): void {
    this.sessao.sair();
  }

  protected usarFotoPadrao(): void {
    this.foto.set(FOTO_PADRAO);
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
      next: foto => {
        this.foto.set(obterUrlDoArquivo(foto));
        this.avisos.sucesso('Foto atualizada com sucesso!');
      },
      error: erro => this.avisos.erro(erro)
    });
  }
}
