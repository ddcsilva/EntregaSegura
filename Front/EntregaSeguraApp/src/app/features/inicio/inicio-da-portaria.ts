import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EntregasApi, FilaDeEntregas, criarOperacoesDaEntrega } from '@app/features/entregas';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { EsqueletoLista } from '@app/shared/esqueleto/esqueleto-lista';
import { EstadoVazio } from '@app/shared/estado-vazio/estado-vazio';
import { contar } from '@app/shared/texto';
import { Titulo } from '@app/shared/titulo/titulo';

@Component({
  selector: 'app-inicio-da-portaria',
  imports: [MatButton, MatIcon, RouterLink, FilaDeEntregas, EsqueletoLista, EstadoVazio, Titulo],
  template: `
    <app-titulo titulo="Portaria">
      <p subtituloPersonalizado class="es-page-header__subtitulo" role="status">
        @if (totais(); as t) {
          {{ contar(t['pendentes'], 'pendente', 'pendentes') }} ·
          <a
            class="es-link"
            routerLink="/entregas"
            [queryParams]="{ status: 'atrasadas', pesquisa: busca() || null }"
            >{{ contar(t['atrasadas'], 'atrasada', 'atrasadas') }}</a
          >
          @if (busca()) {
            na busca
          } @else if (resumo.hasValue()) {
            · {{ contar(resumo.value().retiradasHoje, 'retirada hoje', 'retiradas hoje') }}
          }
        } @else {
          Atendimento de encomendas
        }
      </p>
      <a acoes matButton="filled" routerLink="/entregas/novo"><mat-icon>add</mat-icon>Nova entrega</a>
    </app-titulo>
    <div class="barra">
      <label
        ><mat-icon>search</mat-icon
        ><input
          #campo
          type="search"
          aria-label="Buscar morador ou unidade"
          maxlength="160"
          placeholder="Buscar morador ou unidade"
          [value]="busca()"
          (input)="pesquisar(campo.value)"
      /></label>
      @if (!busca()) {
        <div class="es-segmentos" role="group" aria-label="Filas de atendimento">
          <button [attr.aria-pressed]="!avisar()" (click)="alternar(false)">
            Retirar · {{ totais()?.['notificada'] ?? '–' }}
          </button>
          <button [attr.aria-pressed]="avisar()" (click)="alternar(true)">
            Avisar · {{ totais()?.['recebida'] ?? '–' }}
          </button>
        </div>
      }
    </div>
    @if (resumo.error()) {
      <p role="alert">
        Retiradas de hoje indisponíveis. <button matButton (click)="resumo.reload()">Tentar novamente</button>
      </p>
    }
    @if (retirar.error() || avisos.error()) {
      <p role="alert">Falha ao carregar as filas. <button matButton (click)="recarregar()">Tentar novamente</button></p>
    } @else if (retirar.hasValue() && avisos.hasValue()) {
      @if (!retirar.value().total && !avisos.value().total) {
        <section class="es-card">
          <app-estado-vazio
            [icone]="busca() ? 'search_off' : 'task_alt'"
            [titulo]="busca() ? 'Nenhuma pendência encontrada' : 'Tudo em dia na portaria'"
            [descricao]="
              busca() ? 'Confira o nome ou tente outra unidade.' : 'Nenhuma encomenda espera aviso ou retirada.'
            "
          />
        </section>
      } @else {
        <div class="grade" [class.avisar]="avisar()" [class.buscando]="!!busca()">
          <app-fila-de-entregas
            class="es-card retirar"
            [class.sem]="!retirar.value().total"
            titulo="Aguardando retirada"
            textoVazio="Nenhuma retirada após aviso."
            acao="Confirmar retirada"
            status="notificada"
            [total]="retirar.value().total"
            [entregas]="retirar.value().itens"
            [pesquisa]="busca()"
            (agir)="operacoes.confirmarRetirada($event)"
          />
          <app-fila-de-entregas
            class="es-card avisos"
            [class.sem]="!avisos.value().total"
            titulo="Avisar o morador"
            textoVazio="Todos os moradores já foram avisados."
            acao="Notificar morador"
            status="recebida"
            [total]="avisos.value().total"
            [entregas]="avisos.value().itens"
            [pesquisa]="busca()"
            (agir)="operacoes.notificar($event)"
            (retirar)="operacoes.confirmarRetirada($event)"
          />
        </div>
      }
    } @else {
      <div class="grade"><app-esqueleto-lista class="es-card" /><app-esqueleto-lista class="es-card avisos" /></div>
    }
  `,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    .barra,
    label {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .barra {
      margin-bottom: 16px;
      flex-wrap: wrap;
    }
    label {
      background: var(--es-bg-surface);
      border: 1px solid var(--es-border-strong);
      border-radius: var(--es-raio-controle);
      padding: 0 12px;
      box-sizing: border-box;
      color: var(--es-text-muted);
      width: min(100%, 460px);
    }
    label:focus-within {
      outline: 2px solid var(--es-primary);
    }
    input {
      border: none;
      outline: none;
      font: inherit;
      font-size: 0.9rem;
      background: none;
      color: var(--es-text);
      height: 44px;
      flex: 1;
      min-width: 0;
    }
    .grade {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
    .grade.buscando .sem,
    .es-segmentos {
      display: none;
    }
    @container (max-width:860px) {
      .grade {
        grid-template-columns: minmax(0, 1fr);
      }
      .es-segmentos {
        display: flex;
        flex: 1 0 auto;
      }
      .es-segmentos button {
        flex: 1;
        justify-content: center;
        min-height: 38px;
      }
      label {
        width: 100%;
      }
      .grade:not(.avisar, .buscando) .avisos,
      .grade.avisar:not(.buscando) .retirar {
        display: none;
      }
      .grade.avisar.buscando .avisos {
        order: -1;
      }
    }
  `
})
export class InicioDaPortaria {
  private readonly api = inject(EntregasApi);
  private readonly rota = inject(ActivatedRoute);
  private readonly estado = inject(EstadoDaLista);
  protected readonly contar = contar;
  protected readonly busca = signal(this.rota.snapshot.queryParamMap.get('pesquisa') ?? '');
  protected readonly avisar = signal(this.rota.snapshot.queryParamMap.get('fila') === 'avisar');
  protected readonly resumo = this.api.resumo();
  protected readonly retirar = this.api.pagina(() => ({
    status: 'notificada',
    ordem: 'dataRecebimento',
    pesquisa: this.busca(),
    itens: 5
  }));
  protected readonly avisos = this.api.pagina(() => ({
    status: 'recebida',
    ordem: 'dataRecebimento',
    pesquisa: this.busca(),
    itens: 5
  }));
  protected readonly totais = computed(() => (this.retirar.hasValue() ? this.retirar.value().totais : null));
  protected readonly operacoes = criarOperacoesDaEntrega({ reload: () => this.recarregar() });
  constructor() {
    this.estado.iniciar(this.rota);
  }
  protected recarregar() {
    this.resumo.reload();
    this.retirar.reload();
    return this.avisos.reload();
  }
  protected pesquisar(termo: string) {
    this.busca.set(termo);
    this.estado.guardar(this.rota, { pesquisa: termo || null });
  }
  protected alternar(avisar: boolean) {
    this.avisar.set(avisar);
    this.estado.guardar(this.rota, { fila: avisar ? 'avisar' : null });
  }
}
