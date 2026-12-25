import { Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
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
    <app-titulo titulo="Meu perfil" subtitulo="Gerencie sua foto, aparência e dados da conta." />

    @if (!dados()) {
      <section class="es-card painel">
        <app-esqueleto-lista [linhas]="4" />
      </section>
    } @else if (dados(); as u) {
      <div class="grade">
        <section class="es-card painel identidade">
          <input #campoFoto type="file" hidden [accept]="tiposDeFoto" (change)="enviarFoto(campoFoto)" />
          <app-avatar-usuario
            tamanho="lg"
            [nome]="u.nome"
            [foto]="fotoUrl()"
            [editavel]="true"
            (trocarFoto)="campoFoto.click()"
          />
          <div class="identidade__texto">
            <h2>{{ u.nome }}</h2>
            <p class="es-muted">{{ nomeDoPerfil[u.perfil] }}</p>
            <div class="identidade__botoes">
              <button matButton="outlined" type="button" (click)="campoFoto.click()">
                <mat-icon>photo_camera</mat-icon>
                Trocar foto
              </button>
              @if (fotoUrl()) {
                <button matButton="outlined" type="button" class="botao-perigo" (click)="removerFoto()">
                  <mat-icon>delete</mat-icon>
                  Remover foto
                </button>
              }
            </div>
          </div>
        </section>

        <section class="es-card painel">
          <h2 class="es-secao-titulo">Dados da conta</h2>
          <div class="es-campos">
            <app-campo-fixo rotulo="Nome" icone="person" [valor]="u.nome" />
            <app-campo-fixo rotulo="E-mail" icone="mail" [valor]="u.email" />
            @if (u.telefone) {
              <app-campo-fixo rotulo="Telefone" icone="phone" [valor]="formatarTel(u.telefone)" />
            }
            @if (u.nomeCondominio) {
              <app-campo-fixo rotulo="Condomínio" icone="apartment" [valor]="u.nomeCondominio" />
            }
            @if (u.descricaoUnidade) {
              <app-campo-fixo rotulo="Unidade" icone="home" [valor]="u.descricaoUnidade" />
            }
            @if (u.ramal !== null) {
              <app-campo-fixo rotulo="Ramal" icone="phone_in_talk" [valor]="String(u.ramal)" />
            }
            @if (u.cargo) {
              <app-campo-fixo rotulo="Cargo" icone="badge" [valor]="nomeCargo(u.cargo)" />
            }
            @if (u.dataAdmissao) {
              <app-campo-fixo rotulo="Data de admissão" icone="event" [valor]="formatarDt(u.dataAdmissao)" />
            }
          </div>
        </section>

        <section class="es-card painel preferencias">
          <h2 class="es-secao-titulo">Preferências e segurança</h2>
          <div class="linha-pref">
            <div>
              <strong>Modo escuro</strong>
              <p class="es-muted">Reduz o brilho da tela em ambientes com pouca luz.</p>
            </div>
            <mat-slide-toggle [checked]="tema.escuro()" (change)="tema.alternar()" aria-label="Ativar modo escuro" />
          </div>
          <div class="linha-pref">
            <div>
              <strong>Senha de acesso</strong>
              <p class="es-muted">Ao alterar sua senha, as demais sessões abertas são encerradas.</p>
            </div>
            <a matButton="outlined" routerLink="/alterar-senha">
              <mat-icon>lock</mat-icon>
              Alterar senha
            </a>
          </div>
        </section>
      </div>
    }
  `,
  styles: `
    .grade {
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: 880px;
    }

    .painel {
      padding: 22px;
    }

    .identidade {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 20px;
    }

    .identidade__texto {
      display: flex;
      flex-direction: column;
      gap: 4px;

      h2 {
        font-size: 1.25rem;
      }
    }

    .identidade__botoes {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }

    .linha-pref {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 0;

      & + .linha-pref {
        border-top: 1px solid var(--es-border);
      }

      p {
        font-size: 0.8125rem;
      }
    }
  `,
  imports: [AvatarUsuario, CampoFixo, EsqueletoLista, MatButton, MatIcon, MatSlideToggle, RouterLink, Titulo]
})
export class PerfilUsuarioTela {
  private readonly avisos = inject(Avisos);
  private readonly usuarioApi = inject(UsuarioApi);
  protected readonly tema = inject(Tema);

  protected readonly tiposDeFoto = TIPOS_DE_FOTO.join(',');
  protected readonly nomeDoPerfil = NOME_DO_PERFIL;
  protected readonly formatarTel = formatarTelefone;
  protected readonly formatarDt = formatarData;
  protected readonly String = String;

  private readonly consulta = this.usuarioApi.obterUsuarioLogado();
  protected readonly dados = computed(() => (this.consulta.hasValue() ? this.consulta.value() : null));
  protected readonly fotoUrl = computed(() => {
    const sobrescrita = this.usuarioApi.fotoAtual();
    const caminho = sobrescrita !== undefined ? sobrescrita : (this.dados()?.foto ?? null);
    return caminho ? obterUrlDoArquivo(caminho) : null;
  });

  constructor() {
    avisarFalhas(this.consulta);
  }

  protected nomeCargo(cargo: string): string {
    const mapa: Record<string, string> = { Sindico: 'Síndico', Porteiro: 'Porteiro', Zelador: 'Zelador' };
    return mapa[cargo] ?? cargo;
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
