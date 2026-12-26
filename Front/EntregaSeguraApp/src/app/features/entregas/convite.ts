import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { URL_API } from '@app/core/api/url-api';
import { TiqueteDeRetirada } from './tiquete-de-retirada';
interface Convite {
  portaria: string;
  logradouro: string;
  numero: number;
  cidade: string;
  codigo: string;
  expiraEm: string;
}
@Component({
  selector: 'app-convite',
  imports: [DatePipe, TiqueteDeRetirada],
  template: `<main class="es-card">
    <strong>EntregaSegura</strong>
    @if (convite(); as c) {
      <h1>Retirada autorizada</h1>
      <p>Apresente seu documento com foto e este código individual.</p>
      <app-tiquete-de-retirada [codigo]="c.codigo" />
      <h2>{{ c.portaria }}</h2>
      <p>{{ c.logradouro }}, {{ c.numero }} · {{ c.cidade }}</p>
      <p>Válido até {{ c.expiraEm | date: 'dd/MM/yyyy, HH:mm' }}</p>
    } @else if (invalido()) {
      <h1>Convite indisponível</h1>
      <p>O link pode ter expirado, sido revogado ou já utilizado. Fale com o destinatário.</p>
    } @else {
      <p role="status">Verificando convite…</p>
    }
  </main>`,
  styles: `
    :host {
      display: grid;
      place-items: center;
      min-height: 100dvh;
      padding: 16px;
    }
    main {
      display: grid;
      gap: 16px;
      width: min(460px, 100%);
      padding: clamp(18px, 4vw, 36px);
    }
    strong {
      color: var(--es-primary);
    }
    h1 {
      font-size: 1.5rem;
    }
    h2 {
      font-size: 1.125rem;
    }
    p {
      line-height: 1.6;
      color: var(--es-text-muted);
    }
  `
})
export class ConviteExterno implements OnDestroy {
  protected readonly convite = signal<Convite | null>(null);
  protected readonly invalido = signal(false);
  private timer?: number;
  private readonly consulta = inject(HttpClient)
    .post<Convite>(URL_API + '/convite', JSON.stringify(inject(ActivatedRoute).snapshot.fragment ?? ''), {
      headers: { 'Content-Type': 'application/json' }
    })
    .subscribe({
      next: c => {
        this.convite.set(c);
        this.timer = window.setTimeout(() => this.encerrar(), Date.parse(c.expiraEm) - Date.now());
      },
      error: () => this.encerrar()
    });
  private encerrar(): void {
    this.convite.set(null);
    this.invalido.set(true);
  }
  ngOnDestroy(): void {
    window.clearTimeout(this.timer);
    this.consulta.unsubscribe();
  }
}
