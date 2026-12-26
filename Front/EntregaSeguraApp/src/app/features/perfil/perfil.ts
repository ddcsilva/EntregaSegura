import { imagemDoBloco } from '@app/shared/placa-da-unidade/ler-unidade';
import { Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { RouterLink } from '@angular/router';
import { avisarFalhas } from '@app/core/api/recursos';
import { obterUrlDoArquivo } from '@app/core/api/url-api';
import { Avisos } from '@app/core/avisos/avisos';
import { NOME_DO_PERFIL } from '@app/core/sessao/perfil';
import { UsuarioApi } from '@app/core/sessao/usuario-api';
import { Tema } from '@app/core/tema/tema';
import { AvatarUsuario } from '@app/shared/avatar/avatar-usuario';
import { EsqueletoLista } from '@app/shared/esqueleto/esqueleto-lista';
import { formatarData, formatarTelefone } from '@app/shared/formatar';
import { CampoFixo } from '@app/shared/formulario/campo-fixo';
import { Titulo } from '@app/shared/titulo/titulo';

const TIPOS_DE_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANHO_MAXIMO_DA_FOTO = 2 * 1024 * 1024;

@Component({
  selector: 'app-perfil',
  template: `
    <app-titulo titulo="Meu perfil" />

    @if (dados(); as pessoa) {
      <div class="es-card">
        <section class="identidade">
          <input #campoDaFoto type="file" hidden [accept]="tiposDeFoto" (change)="enviarFoto(campoDaFoto)" />
          <app-avatar-usuario grande [nome]="pessoa.nome" [foto]="fotoUrl()" />
          <div>
            <h2>{{ pessoa.nome }}</h2>
            <p class="es-muted">{{ nomeDoPerfil[pessoa.perfil] }}</p>
            <button matButton="outlined" type="button" (click)="campoDaFoto.click()">Trocar foto</button>
            @if (fotoUrl()) {
              <button matButton type="button" class="botao-perigo" (click)="removerFoto()">Remover foto</button>
            }
          </div>
          <div class="local">
            <img [src]="predio()" alt="" width="72" height="70" />
            <div>
              <strong>{{ pessoa.nomeCondominio || 'Todos os condomínios' }}</strong>
              @if (pessoa.descricaoUnidade) {
                <p>{{ pessoa.descricaoUnidade }}</p>
              } @else {
                <p>{{ pessoa.nomeCondominio ? 'Equipe do condomínio' : 'Administração geral' }}</p>
              }
            </div>
          </div>
        </section>

        <section>
          <dl class="es-dados">
            @for (campo of campos(); track campo.rotulo) {
              <div appCampoFixo [rotulo]="campo.rotulo" [valor]="campo.valor"></div>
            }
          </dl>
        </section>

        <section class="preferencia">
          <div>
            <h2 id="modo-escuro">Modo escuro</h2>
            <p class="es-muted">Menos brilho para ambientes com pouca luz.</p>
          </div>
          <mat-slide-toggle
            hideIcon
            aria-labelledby="modo-escuro"
            [checked]="tema.escuro()"
            (change)="tema.alternar()"
          />
        </section>

        <section class="preferencia">
          <div>
            <h2>Senha</h2>
            <p class="es-muted">Trocar a senha encerra as outras sessões abertas.</p>
          </div>
          <a matButton="outlined" routerLink="/alterar-senha">Alterar senha</a>
        </section>
      </div>
    } @else {
      <section class="es-card">
        <app-esqueleto-lista />
      </section>
    }
  `,
  styles: `
    section {
      padding: 24px;

      & + section {
        border-top: 1px solid var(--es-border);
      }
    }

    p {
      margin-top: 2px;
      font-size: var(--es-texto-md);
    }

    .identidade {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 24px;

      h2 {
        font-size: var(--es-texto-xl);
      }

      button {
        margin-top: 12px;
      }
    }

    .local {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 18px;
      background: linear-gradient(115deg, var(--es-primary-soft), var(--es-bg-surface-subtle));
      border-radius: 12px;
      margin-left: auto;
      overflow-wrap: anywhere;
    }
    .local p {
      color: var(--es-text-muted);
    }
    .identidade > div {
      min-width: 0;
      overflow-wrap: anywhere;
    }
    @media (max-width: 870px) {
      .local {
        width: 100%;
        margin: 0;
        padding: 10px;
      }
      .local img {
        width: 50px;
        height: auto;
      }
      .preferencia {
        flex-wrap: wrap;
      }
      .identidade {
        gap: 14px;
      }
    }
    .preferencia {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
  `,
  imports: [AvatarUsuario, CampoFixo, EsqueletoLista, MatButton, MatSlideToggle, RouterLink, Titulo]
})
export class PerfilUsuarioTela {
  private readonly avisos = inject(Avisos);
  private readonly usuarioApi = inject(UsuarioApi);
  protected readonly tema = inject(Tema);

  protected readonly tiposDeFoto = TIPOS_DE_FOTO.join(',');
  protected readonly nomeDoPerfil = NOME_DO_PERFIL;

  private readonly consulta = this.usuarioApi.obterUsuarioLogado();
  protected readonly dados = computed(() => (this.consulta.hasValue() ? this.consulta.value() : null));
  protected readonly predio = computed(() => imagemDoBloco(this.dados()?.descricaoUnidade ?? ''));
  protected readonly fotoUrl = computed(() => {
    const sobrescrita = this.usuarioApi.fotoAtual();
    const caminho = sobrescrita !== undefined ? sobrescrita : (this.dados()?.foto ?? null);
    return caminho ? obterUrlDoArquivo(caminho) : null;
  });

  /** Só o que se aplica à pessoa: um administrador não tem unidade, e um morador não tem cargo. */
  protected readonly campos = computed(() => {
    const dados = this.dados();
    if (!dados) return [];

    return [
      { rotulo: 'E-mail', valor: dados.email },
      { rotulo: 'Telefone', valor: formatarTelefone(dados.telefone) },

      { rotulo: 'Ramal', valor: dados.ramal === null ? '' : String(dados.ramal) },
      { rotulo: 'Cargo', valor: dados.cargo === 'Sindico' ? 'Síndico' : dados.cargo },
      { rotulo: 'Data de admissão', valor: dados.dataAdmissao && formatarData(dados.dataAdmissao) }
    ].flatMap(({ rotulo, valor }) => (valor ? [{ rotulo, valor }] : []));
  });

  constructor() {
    avisarFalhas(this.consulta);
  }

  protected enviarFoto(campo: HTMLInputElement): void {
    const arquivo = campo.files?.[0];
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

  protected removerFoto(): void {
    this.usuarioApi.removerFoto().subscribe({
      next: () => this.avisos.sucesso('Foto removida com sucesso!'),
      error: erro => this.avisos.erro(erro)
    });
  }
}
