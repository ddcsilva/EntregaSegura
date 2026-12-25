import { Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { itensDe } from '@app/core/api/recursos';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { EntregasApi } from '@app/features/entregas';
import { EsqueletoLista } from '@app/shared/esqueleto/esqueleto-lista';
import { EstadoVazio } from '@app/shared/estado-vazio/estado-vazio';
import { InicioDaPortaria } from './inicio-da-portaria';
import { InicioDoMorador } from './inicio-do-morador';

/** O morador vê o que retirar; os outros perfis, o que a portaria precisa fazer. */
@Component({
  selector: 'app-inicio',
  template: `
    @if (consulta.error()) {
      <section class="es-card">
        <app-estado-vazio
          icone="cloud_off"
          titulo="Não foi possível carregar as entregas."
          descricao="Verifique sua conexão e tente novamente."
        >
          <button matButton="outlined" type="button" (click)="consulta.reload()">Tentar novamente</button>
        </app-estado-vazio>
      </section>
    } @else if (!consulta.hasValue()) {
      <section class="es-card">
        <app-esqueleto-lista />
      </section>
    } @else if (ehMorador) {
      <app-inicio-do-morador [entregas]="entregas()" />
    } @else {
      <app-inicio-da-portaria [entregas]="entregas()" (mudou)="consulta.reload()">
        @if (podeCriar) {
          <a acoes matButton="filled" class="es-acao-fixa" routerLink="/entregas/novo">
            <mat-icon>add</mat-icon>
            Nova entrega
          </a>
        }
      </app-inicio-da-portaria>
    }
  `,
  imports: [EsqueletoLista, EstadoVazio, InicioDaPortaria, InicioDoMorador, MatButton, MatIcon, RouterLink]
})
export class Inicio {
  private readonly sessao = inject(Sessao);

  protected readonly ehMorador = this.sessao.possuiPerfil(Perfil.Morador);
  protected readonly podeCriar = this.sessao.possuiPerfil(Perfil.Sindico, Perfil.Funcionario);

  protected readonly consulta = inject(EntregasApi).obterTodos();
  protected readonly entregas = computed(() => itensDe(this.consulta));
}
