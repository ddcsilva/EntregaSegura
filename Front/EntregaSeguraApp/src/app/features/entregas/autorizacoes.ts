import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Component, afterRenderEffect, ElementRef, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatCheckbox } from '@angular/material/checkbox';
import { firstValueFrom, Observable } from 'rxjs';
import { URL_API } from '@app/core/api/url-api';
import { Avisos } from '@app/core/avisos/avisos';
import { Dialogos } from '@app/shared/confirmacao/dialogos';
import { Entrega } from './entrega.model';

@Component({
  selector: 'app-autorizacoes',
  imports: [FormsModule, MatButton, MatCheckbox, MatFormFieldModule, MatInput, DatePipe],
  template: `
    <h2>Autorizações de retirada</h2>
    @for (a of entrega().autorizacoes; track a.id) {
      <div class="pessoa">
        <strong>{{ a.nome }}</strong> · {{ a.externa ? 'Convidado' : 'Morador' }}<br />
        Até {{ a.expiraEm | date: 'dd/MM, HH:mm' }}
        @if (!a.enviada) {
          <p role="alert">Falha no envio do convite.</p>
        }
        <div>
          <button matButton [disabled]="ocupada()" (click)="reenviar(a.id)">Reenviar convite</button>
          <button matButton [disabled]="ocupada()" (click)="revogar(a.id)">Revogar</button>
        </div>
      </div>
    }
    @if (aberta()) {
      <form #form="ngForm" (ngSubmit)="form.valid && criar()">
        <p>
          A autorização vale por 24 horas, apenas para esta encomenda. A pessoa precisa apresentar o código individual e
          um documento com foto.
        </p>
        <mat-checkbox name="externa" [(ngModel)]="externa">Pessoa sem conta no sistema</mat-checkbox>
        @if (externa) {
          <mat-form-field appearance="outline" subscriptSizing="dynamic"
            ><mat-label>Nome completo no documento</mat-label
            ><input matInput required minlength="3" maxlength="100" name="nome" [(ngModel)]="nome" /><mat-error
              >Informe o nome completo.</mat-error
            ></mat-form-field
          >
        }
        <mat-form-field appearance="outline" subscriptSizing="dynamic"
          ><mat-label>{{ externa ? 'E-mail do convidado' : 'E-mail da conta do morador' }}</mat-label
          ><input type="email" matInput email required maxlength="254" name="email" [(ngModel)]="email" /><mat-error
            >Informe um e-mail válido.</mat-error
          ></mat-form-field
        >
        <div>
          <button matButton type="button" (click)="aberta.set(false)">Cancelar</button>
          <button matButton="filled" type="submit" [disabled]="!form.valid || ocupada()">Enviar convite</button>
        </div>
      </form>
    } @else {
      <button matButton="outlined" (click)="aberta.set(true)">Autorizar retirada</button>
    }
  `,
  styles: `
    :host,
    form {
      display: grid;
      gap: 14px;
    }
    h2 {
      font-size: 1rem;
    }
    p,
    .pessoa {
      font-size: 0.875rem;
      line-height: 1.6;
    }
    .pessoa {
      padding: 12px;
      background: var(--es-bg-surface-subtle);
      border-radius: 8px;
    }
  `
})
export class Autorizacoes {
  readonly entrega = input.required<Entrega>();
  readonly mudou = output<void>();
  private readonly http = inject(HttpClient);
  private readonly avisos = inject(Avisos);
  private readonly dialogos = inject(Dialogos);
  protected readonly aberta = signal(inject(ActivatedRoute).snapshot.queryParamMap.has('autorizar'));
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  constructor() {
    afterRenderEffect(() => {
      if (this.aberta()) this.elemento.nativeElement.querySelector<HTMLInputElement>('form input')?.focus();
    });
  }
  protected readonly ocupada = signal(false);
  protected externa = false;
  protected email = '';
  protected nome = '';
  private get url(): string {
    return URL_API + '/entregas/' + this.entrega().id + '/autorizacoes';
  }
  protected criar(): void {
    void this.executar(
      this.http.post<{ enviada: boolean }>(this.url, {
        externa: this.externa,
        nome: this.externa ? this.nome.trim() : null,
        email: this.email.trim()
      })
    );
  }
  protected reenviar(id: number): void {
    void this.executar(this.http.post<{ enviada: boolean }>(this.url + '/' + id + '/reenviar', {}));
  }
  protected async revogar(id: number): Promise<void> {
    if (
      await firstValueFrom(
        this.dialogos.perguntar({
          titulo: 'Revogar autorização?',
          mensagem: 'O código deixará de funcionar imediatamente.',
          acao: 'Revogar',
          perigosa: true
        })
      )
    )
      await this.executar(this.http.delete<void>(this.url + '/' + id));
  }
  private async executar(operacao: Observable<{ enviada: boolean } | void>): Promise<void> {
    if (this.ocupada()) return;
    this.ocupada.set(true);
    try {
      const resultado = await firstValueFrom(operacao);
      if (resultado && !resultado.enviada) this.avisos.aviso('Autorização salva. Tente reenviar o convite.');
      else this.avisos.sucesso(resultado ? 'Convite enviado.' : 'Autorização revogada.');
      this.aberta.set(false);
      this.nome = '';
      this.email = '';
      this.mudou.emit();
    } catch {
      this.avisos.aviso('Confira o e-mail, a validade e as autorizações já ativas.');
    } finally {
      this.ocupada.set(false);
    }
  }
}
