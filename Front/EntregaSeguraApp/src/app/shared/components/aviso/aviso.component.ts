import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';

export interface Aviso {
  tipo: 'sucesso' | 'atencao' | 'erro';
  titulo: string;
  mensagens: string[];
}

@Component({
    selector: 'app-aviso',
    templateUrl: './aviso.component.html',
    styleUrls: ['./aviso.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AvisoComponent {
  public readonly icone = { sucesso: 'check_circle', atencao: 'warning', erro: 'error' }[this.aviso.tipo];

  constructor(
    @Inject(MAT_SNACK_BAR_DATA) public readonly aviso: Aviso,
    private readonly referencia: MatSnackBarRef<AvisoComponent>
  ) { }

  public fechar(): void {
    this.referencia.dismiss();
  }
}
