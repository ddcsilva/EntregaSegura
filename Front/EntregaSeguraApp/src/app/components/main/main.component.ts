import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subject, debounceTime, takeUntil } from 'rxjs';
import { obterUrlDoArquivo } from '@app/core/url-api';
import { Sessao } from '@app/models/sessao.model';
import { AutenticacaoService } from '@app/services/autenticacao.service';
import { UsuarioService } from '@app/services/usuario.service';
import { CarregamentoService } from '@app/shared/services/carregamento.service';
import { MensagensService } from '@app/shared/services/mensagens.service';
import { ITENS_DO_MENU } from './itens-do-menu';

const FOTO_PADRAO = '/assets/imagens/usuarios/sem-foto.png';
const TAMANHO_MAXIMO_DA_FOTO = 2 * 1024 * 1024;

@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class MainComponent implements OnInit, OnDestroy {
  public readonly tiposDeFoto = ['image/jpeg', 'image/png', 'image/webp'];
  public readonly fotoPadrao = FOTO_PADRAO;
  public sessao: Sessao | null = null;
  public itensDoMenu: typeof ITENS_DO_MENU = [];
  public telaPequena = false;
  public foto = FOTO_PADRAO;

  /** A espera evita que a barra pisque em respostas rápidas. */
  public readonly carregando$ = this.carregamento.ativo$.pipe(debounceTime(100));

  private readonly destruida = new Subject<void>();

  constructor(
    private readonly observador: BreakpointObserver,
    private readonly carregamento: CarregamentoService,
    private readonly mensagens: MensagensService,
    private readonly usuarioService: UsuarioService,
    private readonly autenticacaoService: AutenticacaoService
  ) { }

  ngOnInit(): void {
    this.observador.observe('(max-width: 800px)').pipe(takeUntil(this.destruida))
      .subscribe(resultado => this.telaPequena = resultado.matches);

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

  private atualizarMenu(sessao: Sessao | null): void {
    this.sessao = sessao;

    // Com a senha provisória, a API só permite trocar a senha
    this.itensDoMenu = sessao && !sessao.deveTrocarSenha
      ? ITENS_DO_MENU.filter(item => item.perfis.includes(sessao.perfil))
      : [];
  }

  private exibirFoto(foto: string | null): void {
    this.foto = foto ? obterUrlDoArquivo(foto) : FOTO_PADRAO;
  }
}
