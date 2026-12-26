import { Component, inject } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { AvatarUsuario } from '@app/shared/avatar/avatar-usuario';
import { CampoFixo } from '@app/shared/formulario/campo-fixo';
import { formatarTelefone } from '@app/shared/formatar';

interface DadosDaFicha {
  pessoa: { nome: string; email: string; telefone: string };
  titulo: string;
  condominio: string;
  editar: string | null;
  campos: { rotulo: string; valor: string }[];
  mapa?: { condominio: number; bloco: number; unidade: number };
}

export function abrirFichaDePessoa(dialogos: MatDialog, data: DadosDaFicha) {
  dialogos.open(FichaDePessoa, {
    data,
    position: { right: '0' },
    width: '430px',
    maxWidth: '100vw',
    height: '100dvh',
    maxHeight: '100dvh',
    panelClass: 'es-ficha-lateral',
    autoFocus: 'first-tabbable'
  });
}

@Component({
  selector: 'app-ficha-de-pessoa',
  imports: [MatDialogModule, MatButton, MatIconButton, MatIcon, AvatarUsuario, CampoFixo, RouterLink],
  template: `
    <header>
      <h2 mat-dialog-title>{{ dados.titulo }}</h2>
      <button type="button" matIconButton mat-dialog-close aria-label="Fechar ficha"><mat-icon>close</mat-icon></button>
    </header>
    <mat-dialog-content>
      <div class="identidade">
        <app-avatar-usuario [nome]="dados.pessoa.nome" grande />
        <h3>{{ dados.pessoa.nome }}</h3>
        <p>{{ dados.condominio }}</p>
      </div>
      <dl class="es-dados">
        @for (c of dados.campos; track c.rotulo) {
          <div appCampoFixo [rotulo]="c.rotulo" [valor]="c.valor"></div>
        }
        <div appCampoFixo rotulo="Telefone" [valor]="telefone(dados.pessoa.telefone)"></div>
        <div appCampoFixo rotulo="E-mail" [valor]="dados.pessoa.email"></div>
      </dl>
    </mat-dialog-content>
    <mat-dialog-actions>
      @if (dados.mapa; as m) {
        <a
          matButton
          mat-dialog-close
          [routerLink]="['/condominios', m.condominio, 'mapa']"
          [queryParams]="{ bloco: m.bloco, unidade: m.unidade }"
          >Ver unidade no mapa</a
        >
      }
      @if (dados.editar) {
        <a matButton="filled" mat-dialog-close [routerLink]="dados.editar">Editar</a>
      }
    </mat-dialog-actions>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 18px 16px 24px;
    }
    header h2.mat-mdc-dialog-title {
      padding: 0;
      margin: 0;
      font-size: var(--es-texto-lg);
    }
    .identidade {
      text-align: center;
      padding: 22px 12px;
      border-radius: 12px;
      background: linear-gradient(145deg, var(--es-primary-soft), var(--es-bg-surface-subtle));
      overflow-wrap: anywhere;
    }
    h3 {
      font-size: 1.125rem;
      margin: 12px 0 4px;
      font-weight: 700;
    }
    p {
      font-size: var(--es-texto-md);
      color: var(--es-text-muted);
    }
    .es-dados {
      margin-top: 24px;
    }
    mat-dialog-content {
      flex: 1;
      max-height: none;
    }
    mat-dialog-actions {
      border-top: 1px solid var(--es-border);
    }
  `
})
class FichaDePessoa {
  protected readonly dados = inject<DadosDaFicha>(MAT_DIALOG_DATA);
  protected readonly telefone = formatarTelefone;
}
