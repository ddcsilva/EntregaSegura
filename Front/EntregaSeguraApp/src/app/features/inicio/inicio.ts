import { Component, inject } from '@angular/core';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { InicioDaPortaria } from './inicio-da-portaria';
import { InicioDoMorador } from './inicio-do-morador';
import { InicioGestao } from './inicio-gestao';

@Component({
  selector: 'app-inicio',
  imports: [InicioDaPortaria, InicioDoMorador, InicioGestao],
  template: `
    @if (morador) {
      <app-inicio-do-morador />
    } @else if (gestao) {
      <app-inicio-gestao />
    } @else {
      <app-inicio-da-portaria />
    }
  `
})
export class Inicio {
  private readonly sessao = inject(Sessao);
  protected readonly morador = this.sessao.possuiPerfil(Perfil.Morador);
  protected readonly gestao = this.sessao.possuiPerfil(Perfil.Administrador, Perfil.Sindico);
}
